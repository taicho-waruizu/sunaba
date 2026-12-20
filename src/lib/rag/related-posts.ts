import "server-only";
import {
  and,
  cosineDistance,
  eq,
  inArray,
  isNotNull,
  lt,
  ne,
  sql,
} from "drizzle-orm";
import { db } from "@/lib/db/client";
import { aiReplies, aiReplyMessages, posts } from "@/lib/db/schema";

// 過去の投稿の探し方。数字の理由は docs/table-design.md の「過去の投稿の探し方」を参照。
// どれもダミーの投稿で決めた仮の値なので、実際の投稿を見て調整する。

/** 類似度(コサイン類似度)の下限 */
const MIN_SIMILARITY = 0.65;
/** いちばん似ているものとの差が、これ以内のものだけ使う */
const MAX_SIMILARITY_GAP = 0.08;
/** 使う投稿と発言の、合わせた最大件数 */
const MAX_RELATED_TEXTS = 5;
/** これより短い本文は、内容に関係なく短いものどうしが似てしまうので、検索に使わない */
const MIN_SEARCHABLE_LENGTH = 10;

/** 返信の材料にする、同じ人が前に書いたもの */
export type RelatedText = {
  id: number;
  content: string;
  createdAt: Date;
} & (
  | { kind: "post" }
  // 会話での発言。発言だけでは何の話かわからないので、元の投稿の本文も持つ
  | { kind: "message"; postContent: string }
);

/** 根拠にしたものとして、返信と一緒に保存する ID */
export type RelatedIds = {
  relatedPostIds: number[];
  relatedMessageIds: number[];
};

export function toRelatedIds(texts: RelatedText[]): RelatedIds {
  const idsOf = (kind: RelatedText["kind"]) =>
    texts.filter((text) => text.kind === kind).map(({ id }) => id);
  return { relatedPostIds: idsOf("post"), relatedMessageIds: idsOf("message") };
}

/** 検索に使える長さの本文か。false なら埋め込みを作らない */
export function isSearchable(content: string): boolean {
  return [...content.trim()].length >= MIN_SEARCHABLE_LENGTH;
}

/**
 * そのユーザーの投稿と会話での発言から、似ているものを似ている順に返す。
 * 投稿を探す範囲は次のどちらかで決める。
 * - beforePostId:この投稿より前の投稿(最初の返信)
 * - exceptPostId:この投稿以外の投稿(会話の返事。元の投稿はもともとプロンプトに入れるため)
 *
 * 発言は、その投稿に続く会話のものを除いて探す(今の会話はもともとプロンプトに入れるため)。
 * キャラの返事は、事実と違うことを書いている場合があるので探さない。
 */
export async function findRelatedTexts({
  userId,
  embedding,
  ...range
}: { userId: string; embedding: number[] } & (
  | { beforePostId: number }
  | { exceptPostId: number }
)): Promise<RelatedText[]> {
  const isBefore = "beforePostId" in range;
  const postId = isBefore ? range.beforePostId : range.exceptPostId;
  const postDistance = cosineDistance(posts.embedding, embedding);
  const messageDistance = cosineDistance(aiReplyMessages.embedding, embedding);

  const [nearestPosts, nearestMessages] = await Promise.all([
    db
      .select({
        id: posts.id,
        content: posts.content,
        createdAt: posts.createdAt,
        distance: postDistance.mapWith(Number),
      })
      .from(posts)
      .where(
        and(
          eq(posts.userId, userId),
          isBefore ? lt(posts.id, postId) : ne(posts.id, postId),
          isNotNull(posts.embedding),
        ),
      )
      .orderBy(postDistance)
      .limit(MAX_RELATED_TEXTS),
    db
      .select({
        id: aiReplyMessages.id,
        // 本文が null になるのはキャラの返事だけで、ここでは発言だけを選ぶ
        content: sql<string>`${aiReplyMessages.content}`,
        createdAt: aiReplyMessages.createdAt,
        postContent: posts.content,
        distance: messageDistance.mapWith(Number),
      })
      .from(aiReplyMessages)
      .innerJoin(aiReplies, eq(aiReplies.id, aiReplyMessages.aiReplyId))
      .innerJoin(posts, eq(posts.id, aiReplies.postId))
      .where(
        and(
          eq(aiReplyMessages.userId, userId),
          ne(posts.id, postId),
          isNotNull(aiReplyMessages.embedding),
        ),
      )
      .orderBy(messageDistance)
      .limit(MAX_RELATED_TEXTS),
  ]);

  const nearest = [
    ...nearestPosts.map((post) => ({ kind: "post" as const, ...post })),
    ...nearestMessages.map((message) => ({
      kind: "message" as const,
      ...message,
    })),
  ].sort((a, b) => a.distance - b.distance);
  if (nearest.length === 0) {
    return [];
  }

  const threshold = Math.max(
    MIN_SIMILARITY,
    1 - nearest[0].distance - MAX_SIMILARITY_GAP,
  );
  return nearest
    .filter((text) => 1 - text.distance >= threshold)
    .slice(0, MAX_RELATED_TEXTS)
    .map(({ distance: _, ...text }) => text);
}

/**
 * ID で指定した投稿と発言を返す。前の返信で根拠にしたものを読み直すのに使う。
 * 削除されたものの ID が残っていることがあるので、見つかったものだけを返す
 */
export async function getRelatedTexts({
  userId,
  relatedPostIds,
  relatedMessageIds,
}: { userId: string } & RelatedIds): Promise<RelatedText[]> {
  const [foundPosts, foundMessages] = await Promise.all([
    db
      .select({
        id: posts.id,
        content: posts.content,
        createdAt: posts.createdAt,
      })
      .from(posts)
      .where(and(eq(posts.userId, userId), inArray(posts.id, relatedPostIds))),
    db
      .select({
        id: aiReplyMessages.id,
        // 本文が null になるのはキャラの返事だけで、ここでは発言だけを選ぶ
        content: sql<string>`${aiReplyMessages.content}`,
        createdAt: aiReplyMessages.createdAt,
        postContent: posts.content,
      })
      .from(aiReplyMessages)
      .innerJoin(aiReplies, eq(aiReplies.id, aiReplyMessages.aiReplyId))
      .innerJoin(posts, eq(posts.id, aiReplies.postId))
      .where(
        and(
          eq(aiReplyMessages.userId, userId),
          inArray(aiReplyMessages.id, relatedMessageIds),
        ),
      ),
  ]);
  return [
    ...foundPosts.map((post) => ({ kind: "post" as const, ...post })),
    ...foundMessages.map((message) => ({
      kind: "message" as const,
      ...message,
    })),
  ];
}
