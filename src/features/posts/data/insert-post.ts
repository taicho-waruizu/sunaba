import "server-only";
import { db } from "@/lib/db/client";
import { AI_CHARACTERS, aiReplies, posts } from "@/lib/db/schema";

/**
 * 投稿と、キャラ3人分の「考え中」の返信をまとめて保存し、投稿の ID を返す。
 * 本文は parseContent()(src/lib/post-content.ts)で確かめたものを渡す。
 */
export async function insertPost(
  userId: string,
  content: string,
): Promise<number> {
  return db.transaction(async (tx) => {
    const [post] = await tx
      .insert(posts)
      .values({ userId, content })
      .returning({ id: posts.id });

    await tx
      .insert(aiReplies)
      .values(
        AI_CHARACTERS.map((character) => ({ postId: post.id, character })),
      );

    return post.id;
  });
}
