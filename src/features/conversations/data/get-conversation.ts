import "server-only";
import { and, asc, eq } from "drizzle-orm";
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
    })
    .from(posts)
    .innerJoin(aiReplies, eq(aiReplies.postId, posts.id))
    .where(and(eq(posts.id, postId), eq(posts.userId, userId)))
    .limit(1);
  if (!row) {
    return null;
  }

  const messages = await db
    .select({
      id: aiReplyMessages.id,
      role: aiReplyMessages.role,
      status: currentStatus(aiReplyMessages),
      content: aiReplyMessages.content,
    })
    .from(aiReplyMessages)
    .where(eq(aiReplyMessages.aiReplyId, row.reply.id))
    .orderBy(asc(aiReplyMessages.id));

  const sentCount = messages.filter(({ role }) => role === "user").length;
  return {
    ...row,
    messages,
    sentCount,
    remainingMessages: Math.max(0, MAX_USER_MESSAGES - sentCount),
  };
}
