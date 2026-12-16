import "server-only";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import {
  type AiCharacter,
  type AiReplyStatus,
  aiReplies,
  posts,
  user,
} from "@/lib/db/schema";

/** 一度に読み出す投稿の数 */
const TIMELINE_LIMIT = 20;

export type TimelinePost = {
  id: number;
  content: string;
  createdAt: Date;
  author: { id: string; name: string; image: string | null };
  reply: {
    id: number;
    character: AiCharacter;
    status: AiReplyStatus;
    // done のときだけ入る
    content: string | null;
  };
};

/**
 * 1人のユーザーの投稿を、AI の返信と一緒に新しい順で返す。
 * 投稿は本人にしか見せないので、userId には必ずログイン中のユーザーの ID を渡す。
 * 考え中のまま2分たった返信は failed として返す(docs/table-design.md の「考え中のまま止まった返信」)。
 */
export async function getTimeline(userId: string): Promise<TimelinePost[]> {
  return (
    db
      .select({
        id: posts.id,
        content: posts.content,
        createdAt: posts.createdAt,
        author: { id: user.id, name: user.name, image: user.image },
        reply: {
          id: aiReplies.id,
          character: aiReplies.character,
          // アプリと DB の時計のずれに影響されないよう、DB の時刻で比べる
          status: sql<AiReplyStatus>`case
          when ${aiReplies.status} = 'pending' and ${aiReplies.updatedAt} < now() - interval '2 minutes'
          then 'failed' else ${aiReplies.status} end`,
          content: aiReplies.content,
        },
      })
      .from(posts)
      .innerJoin(user, eq(user.id, posts.userId))
      // 返信は投稿と一緒に必ず1つ作るので、1つの投稿が1行になる
      .innerJoin(aiReplies, eq(aiReplies.postId, posts.id))
      .where(eq(posts.userId, userId))
      .orderBy(desc(posts.id))
      .limit(TIMELINE_LIMIT)
  );
}
