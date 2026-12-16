import "server-only";
import { and, eq } from "drizzle-orm";
import { embedText } from "@/lib/ai/embedding";
import { generateReply } from "@/lib/ai/reply";
import { db } from "@/lib/db/client";
import { type AiCharacter, aiReplies, posts } from "@/lib/db/schema";
import { logError } from "@/lib/log-error";
import {
  findRelatedTexts,
  isSearchable,
  type RelatedIds,
  type RelatedText,
  toRelatedIds,
} from "@/lib/rag/related-posts";

type Post = { id: number; userId: string; content: string };

/**
 * 投稿への最初の返信を作って保存する。character には、投稿と一緒に保存したキャラを渡す。
 * 画面を待たせないように after() の中で呼ぶ。エラーは投げず、失敗した返信は failed にする。
 */
export async function generateFirstReply(
  post: Post,
  character: AiCharacter,
): Promise<void> {
  const relatedTexts = await prepareRelatedTexts(post);
  await generateAndSaveReply(post, character, relatedTexts);
}

/** 投稿の埋め込みを保存し、似ている過去の投稿と発言を探す。失敗したら、どちらもなしで続ける */
async function prepareRelatedTexts(post: Post): Promise<RelatedText[]> {
  if (!isSearchable(post.content)) {
    return [];
  }

  try {
    const embedding = await embedText(post.content);
    await db.update(posts).set({ embedding }).where(eq(posts.id, post.id));
    return await findRelatedTexts({
      userId: post.userId,
      embedding,
      beforePostId: post.id,
    });
  } catch (error) {
    logError(`過去の投稿を探せませんでした(投稿 ${post.id})`, error);
    return [];
  }
}

async function generateAndSaveReply(
  post: Post,
  character: AiCharacter,
  relatedTexts: RelatedText[],
): Promise<void> {
  try {
    const content = await generateReply({
      character,
      content: post.content,
      relatedTexts,
    });
    await finishReply(post.id, character, {
      status: "done",
      content,
      ...toRelatedIds(relatedTexts),
    });
  } catch (error) {
    logError(`返信を作れませんでした(投稿 ${post.id}、${character})`, error);
    // ここも失敗したら pending のまま残るが、2分たてば失敗として扱われる
    await finishReply(post.id, character, { status: "failed" }).catch(
      (error: unknown) => logError("返信を failed にできませんでした", error),
    );
  }
}

/** 結果を保存する。もう終わっている返信を上書きしないように、pending の行だけを更新する */
async function finishReply(
  postId: number,
  character: AiCharacter,
  result:
    | ({ status: "done"; content: string } & RelatedIds)
    | { status: "failed" },
): Promise<void> {
  await db
    .update(aiReplies)
    .set(result)
    .where(
      and(
        eq(aiReplies.postId, postId),
        eq(aiReplies.character, character),
        eq(aiReplies.status, "pending"),
      ),
    );
}
