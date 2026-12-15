import "server-only";
import { db } from "@/lib/db/client";
import {
  AI_CHARACTERS,
  type AiCharacter,
  aiReplies,
  posts,
} from "@/lib/db/schema";

/**
 * 投稿と、「考え中」の返信をまとめて保存し、投稿の ID と返信するキャラを返す。
 * 返信するのは1人だけで、キャラはランダムに選ぶ。
 * 本文は parseContent()(src/lib/post-content.ts)で確かめたものを渡す。
 */
export async function insertPost(
  userId: string,
  content: string,
): Promise<{ postId: number; character: AiCharacter }> {
  const character =
    AI_CHARACTERS[Math.floor(Math.random() * AI_CHARACTERS.length)];

  return db.transaction(async (tx) => {
    const [post] = await tx
      .insert(posts)
      .values({ userId, content })
      .returning({ id: posts.id });

    await tx.insert(aiReplies).values({ postId: post.id, character });

    return { postId: post.id, character };
  });
}
