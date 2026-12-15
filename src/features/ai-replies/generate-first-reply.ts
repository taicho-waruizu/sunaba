import "server-only";
import { APICallError, RetryError } from "ai";
import { and, eq } from "drizzle-orm";
import { embedText } from "@/lib/ai/embedding";
import { generateReply } from "@/lib/ai/reply";
import { db } from "@/lib/db/client";
import { type AiCharacter, aiReplies, posts } from "@/lib/db/schema";
import {
  findRelatedPosts,
  isSearchable,
  type RelatedPost,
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
  const relatedPosts = await prepareRelatedPosts(post);
  await generateAndSaveReply(post, character, relatedPosts);
}

/** 投稿の埋め込みを保存し、似ている過去の投稿を探す。失敗したら、過去の投稿なしで続ける */
async function prepareRelatedPosts(post: Post): Promise<RelatedPost[]> {
  if (!isSearchable(post.content)) {
    return [];
  }

  try {
    const embedding = await embedText(post.content);
    await db.update(posts).set({ embedding }).where(eq(posts.id, post.id));
    return await findRelatedPosts({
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
  relatedPosts: RelatedPost[],
): Promise<void> {
  try {
    const content = await generateReply({
      character,
      content: post.content,
      relatedPosts,
    });
    await finishReply(post.id, character, {
      status: "done",
      content,
      relatedPostIds: relatedPosts.map(({ id }) => id),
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
    | { status: "done"; content: string; relatedPostIds: number[] }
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

/** エラーには投稿の本文や埋め込みが含まれることがあるので、種類とコードだけをログに出す */
function logError(message: string, error: unknown): void {
  const source = RetryError.isInstance(error) ? error.lastError : error;
  if (APICallError.isInstance(source)) {
    console.error(message, source.name, source.statusCode);
    return;
  }
  // Drizzle は DB のエラーを cause に入れる
  const cause = source instanceof Error ? (source.cause ?? source) : source;
  console.error(message, cause instanceof Error ? cause.name : "不明なエラー");
}
