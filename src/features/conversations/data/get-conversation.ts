import "server-only";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { currentStatus } from "@/features/ai-replies/data/stale-pending";
import { MAX_USER_MESSAGES } from "@/features/conversations/data/insert-message";
import { db } from "@/lib/db/client";
import {
  type AiCharacter,
  type AiReplyMessageRole,
  type AiReplyStatus,
  aiReplies,
  aiReplyMessages,
  posts,
} from "@/lib/db/schema";

export type Conversation = {
  post: { id: number; content: string; createdAt: Date };
  reply: {
    id: number;
    character: AiCharacter;
    status: AiReplyStatus;
    // done のときだけ入る
    content: string | null;
  };
  // 古い順
  messages: {
    id: number;
    role: AiReplyMessageRole;
    status: AiReplyStatus;
    // キャラの返事は done のときだけ入る
    content: string | null;
  }[];
  /**
   * 最初の返信が根拠にした過去の投稿。似ている順。
   * similarity は元の投稿とのコサイン類似度で、どちらかの埋め込みがないときは null
   */
  relatedPosts: {
    id: number;
    content: string;
    createdAt: Date;
    similarity: number | null;
  }[];
  /** これまでに発言した数 */
  sentCount: number;
  /** あと何回発言できるか */
  remainingMessages: number;
};

/**
 * 1つの投稿と、AI の返信、それに続く会話を返す。
 * 投稿は本人にしか見せないので、ほかの人の投稿は、存在しないときと同じ null を返す。
 */
export async function getConversation(
  userId: string,
  postId: number,
): Promise<Conversation | null> {
  const [row] = await db
    .select({
      post: {
        id: posts.id,
        content: posts.content,
        createdAt: posts.createdAt,
      },
      reply: {
        id: aiReplies.id,
        character: aiReplies.character,
        status: currentStatus(aiReplies),
        content: aiReplies.content,
      },
      relatedPostIds: aiReplies.relatedPostIds,
    })
    .from(posts)
    .innerJoin(aiReplies, eq(aiReplies.postId, posts.id))
    .where(and(eq(posts.id, postId), eq(posts.userId, userId)))
    .limit(1);
  if (!row) {
    return null;
  }

  const { relatedPostIds, ...rest } = row;
  const [messages, relatedPosts] = await Promise.all([
    getMessages(rest.reply.id),
    getRelatedPosts(userId, rest.post.id, relatedPostIds),
  ]);

  const sentCount = messages.filter(({ role }) => role === "user").length;
  return {
    ...rest,
    messages,
    relatedPosts,
    sentCount,
    remainingMessages: Math.max(0, MAX_USER_MESSAGES - sentCount),
  };
}

function getMessages(aiReplyId: number) {
  return db
    .select({
      id: aiReplyMessages.id,
      role: aiReplyMessages.role,
      status: currentStatus(aiReplyMessages),
      content: aiReplyMessages.content,
    })
    .from(aiReplyMessages)
    .where(eq(aiReplyMessages.aiReplyId, aiReplyId))
    .orderBy(asc(aiReplyMessages.id));
}

// 根拠にした投稿と比べるための、元の投稿
const originalPosts = alias(posts, "original_posts");

/**
 * 根拠にした過去の投稿を、元の投稿と似ている順に返す。
 * 削除された投稿の ID が残っていることがあるので、見つかったものだけを返す
 */
async function getRelatedPosts(
  userId: string,
  postId: number,
  relatedPostIds: number[],
): Promise<Conversation["relatedPosts"]> {
  if (relatedPostIds.length === 0) {
    return [];
  }
  // 埋め込みがないときは null になる
  const similarity = sql<
    number | null
  >`1 - (${posts.embedding} <=> ${originalPosts.embedding})`.mapWith(Number);
  return db
    .select({
      id: posts.id,
      content: posts.content,
      createdAt: posts.createdAt,
      similarity,
    })
    .from(posts)
    .innerJoin(originalPosts, eq(originalPosts.id, postId))
    .where(and(eq(posts.userId, userId), inArray(posts.id, relatedPostIds)))
    .orderBy(sql`${similarity} desc nulls last`, desc(posts.id));
}
