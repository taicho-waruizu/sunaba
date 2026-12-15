import "server-only";
import { and, cosineDistance, eq, isNotNull, lt } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { posts } from "@/lib/db/schema";

// 過去の投稿の探し方。数字の理由は docs/table-design.md の「過去の投稿の探し方」を参照。
// どれもダミーの投稿で決めた仮の値なので、実際の投稿を見て調整する。

/** 類似度(コサイン類似度)の下限 */
const MIN_SIMILARITY = 0.65;
/** いちばん似ている投稿との差が、これ以内のものだけ使う */
const MAX_SIMILARITY_GAP = 0.08;
/** 使う投稿の最大件数 */
const MAX_RELATED_POSTS = 5;
/** これより短い本文は、内容に関係なく短いものどうしが似てしまうので、検索に使わない */
const MIN_SEARCHABLE_LENGTH = 10;

export type RelatedPost = {
  id: number;
  content: string;
  createdAt: Date;
};

/** 検索に使える長さの本文か。false なら埋め込みを作らない */
export function isSearchable(content: string): boolean {
  return [...content.trim()].length >= MIN_SEARCHABLE_LENGTH;
}

/** そのユーザーの beforePostId より前の投稿から、似ているものを似ている順に返す */
export async function findRelatedPosts({
  userId,
  embedding,
  beforePostId,
}: {
  userId: string;
  embedding: number[];
  beforePostId: number;
}): Promise<RelatedPost[]> {
  const distance = cosineDistance(posts.embedding, embedding);

  const nearest = await db
    .select({
      id: posts.id,
      content: posts.content,
      createdAt: posts.createdAt,
      distance: distance.mapWith(Number),
    })
    .from(posts)
    .where(
      and(
        eq(posts.userId, userId),
        lt(posts.id, beforePostId),
        isNotNull(posts.embedding),
      ),
    )
    .orderBy(distance)
    .limit(MAX_RELATED_POSTS);

  if (nearest.length === 0) {
    return [];
  }

  const threshold = Math.max(
    MIN_SIMILARITY,
    1 - nearest[0].distance - MAX_SIMILARITY_GAP,
  );
  return nearest
    .filter((post) => 1 - post.distance >= threshold)
    .map(({ id, content, createdAt }) => ({ id, content, createdAt }));
}
