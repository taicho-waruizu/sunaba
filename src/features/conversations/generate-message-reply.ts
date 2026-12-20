import "server-only";
import { and, asc, eq, lt } from "drizzle-orm";
import { MAX_USER_MESSAGES } from "@/features/conversations/data/insert-message";
import { embedText } from "@/lib/ai/embedding";
import {
  type ConversationTurn,
  generateConversationReply,
} from "@/lib/ai/reply";
import { db } from "@/lib/db/client";
import { aiReplies, aiReplyMessages, posts } from "@/lib/db/schema";
import { logError } from "@/lib/log-error";
import {
  findRelatedTexts,
  getRelatedTexts,
  isSearchable,
  type RelatedIds,
  type RelatedText,
  toRelatedIds,
} from "@/lib/rag/related-posts";

type Message = {
  /** 返事をする、ユーザーの発言の ID */
  messageId: number;
  /** 「考え中」で保存した、キャラの返事の ID */
  replyMessageId: number;
  aiReplyId: number;
  userId: string;
  /** ユーザーの発言の本文 */
  content: string;
};

/**
 * ユーザーの発言へのキャラの返事を作って保存する。
 * 画面を待たせないように after() の中で呼ぶ。エラーは投げず、失敗した返事は failed にする。
 */
export async function generateMessageReply(message: Message): Promise<void> {
  const { replyMessageId } = message;
  try {
    const context = await getContext(message);
    const found = await prepareRelatedTexts(message, context.post.id);
    const relatedTexts = mergeTexts(found, context.firstReplyTexts);

    const content = await generateConversationReply({
      character: context.character,
      post: context.post,
      turns: context.turns,
      relatedTexts,
      isLast: context.isLast,
    });
    await finishMessage(replyMessageId, {
      status: "done",
      content,
      ...toRelatedIds(relatedTexts),
    });
  } catch (error) {
    logError(`会話の返事を作れませんでした(発言 ${replyMessageId})`, error);
    // ここも失敗したら pending のまま残るが、2分たてば失敗として扱われる
    await finishMessage(replyMessageId, { status: "failed" }).catch(
      (error: unknown) =>
        logError("会話の返事を failed にできませんでした", error),
    );
  }
}

/** 元の投稿、最初の返信、今の発言までの会話を読み出す */
async function getContext({ replyMessageId, aiReplyId, userId }: Message) {
  const [first] = await db
    .select({
      post: {
        id: posts.id,
        content: posts.content,
        createdAt: posts.createdAt,
      },
      character: aiReplies.character,
      content: aiReplies.content,
      relatedPostIds: aiReplies.relatedPostIds,
      relatedMessageIds: aiReplies.relatedMessageIds,
    })
    .from(aiReplies)
    .innerJoin(posts, eq(posts.id, aiReplies.postId))
    .where(and(eq(aiReplies.id, aiReplyId), eq(posts.userId, userId)));
  if (!first || first.content === null) {
    throw new Error("会話の元の返信が見つかりません。");
  }

  // 失敗した返事は本文がないので除く
  const messages = await db
    .select({ role: aiReplyMessages.role, content: aiReplyMessages.content })
    .from(aiReplyMessages)
    .where(
      and(
        eq(aiReplyMessages.aiReplyId, aiReplyId),
        lt(aiReplyMessages.id, replyMessageId),
        eq(aiReplyMessages.status, "done"),
      ),
    )
    .orderBy(asc(aiReplyMessages.id));

  const turns: ConversationTurn[] = [
    { role: "ai", content: first.content },
    ...messages.map(({ role, content }) => ({ role, content: content ?? "" })),
  ];

  // 最初の返信で触れた話が続くことがあるので、会話でも使えるようにする
  const firstReplyTexts = await getRelatedTexts({ userId, ...first });

  return {
    post: first.post,
    character: first.character,
    turns,
    firstReplyTexts,
    isLast:
      messages.filter(({ role }) => role === "user").length >=
      MAX_USER_MESSAGES,
  };
}

/** 発言の埋め込みを保存し、似ている過去の投稿と発言を探す。失敗したら、どちらもなしで続ける */
async function prepareRelatedTexts(
  { messageId, userId, content }: Message,
  postId: number,
): Promise<RelatedText[]> {
  if (!isSearchable(content)) {
    return [];
  }

  try {
    const embedding = await embedText(content);
    await db
      .update(aiReplyMessages)
      .set({ embedding })
      .where(eq(aiReplyMessages.id, messageId));
    return await findRelatedTexts({ userId, embedding, exceptPostId: postId });
  } catch (error) {
    logError(`過去の投稿を探せませんでした(発言 ${messageId})`, error);
    return [];
  }
}

function mergeTexts(...lists: RelatedText[][]): RelatedText[] {
  return [
    ...new Map(
      lists.flat().map((text) => [`${text.kind}:${text.id}`, text]),
    ).values(),
  ];
}

/** 結果を保存する。もう終わっている返事を上書きしないように、pending の行だけを更新する */
async function finishMessage(
  replyMessageId: number,
  result:
    | ({ status: "done"; content: string } & RelatedIds)
    | { status: "failed" },
): Promise<void> {
  await db
    .update(aiReplyMessages)
    .set(result)
    .where(
      and(
        eq(aiReplyMessages.id, replyMessageId),
        eq(aiReplyMessages.status, "pending"),
      ),
    );
}
