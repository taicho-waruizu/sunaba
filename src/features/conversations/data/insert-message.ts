import "server-only";
import { and, count, eq } from "drizzle-orm";
import {
  currentStatus,
  isStalePending,
} from "@/features/ai-replies/data/stale-pending";
import { db } from "@/lib/db/client";
import { aiReplies, aiReplyMessages, posts } from "@/lib/db/schema";

/** 1つの会話で発言できる回数(3往復まで) */
export const MAX_USER_MESSAGES = 3;

export type InsertMessageResult =
  // messageId は発言、replyMessageId は「考え中」で保存したキャラの返事の ID
  | { ok: true; messageId: number; replyMessageId: number }
  | {
      ok: false;
      reason: "not_found" | "not_ready" | "outdated" | "busy" | "limit";
    };

/**
 * 発言と、「考え中」のキャラの返事をまとめて保存する。
 * aiReplyId はブラウザから来る値なので、ログイン中のユーザーの投稿への返信かをここで確かめる。
 * sentCount は、送った画面に出ていた発言の数。実際の数と違えば保存しない。
 * 通信が切れて同じ発言が自動で送り直されたときや、別のタブの古い画面から送られたときに、
 * 発言が重なって3回のうちの1回を使ってしまうのを防ぐ。
 * 本文は parseContent()(src/lib/post-content.ts)で確かめたものを渡す。
 */
export async function insertMessage({
  userId,
  aiReplyId,
  sentCount,
  content,
}: {
  userId: string;
  aiReplyId: number;
  sentCount: number;
  content: string;
}): Promise<InsertMessageResult> {
  return db.transaction(async (tx) => {
    // 同じ会話への発言が重なっても回数を正しく数えられるよう、返信の行をロックして順番に処理する
    const [reply] = await tx
      .select({ status: currentStatus(aiReplies) })
      .from(aiReplies)
      .innerJoin(posts, eq(posts.id, aiReplies.postId))
      .where(and(eq(aiReplies.id, aiReplyId), eq(posts.userId, userId)))
      .for("update", { of: aiReplies });
    if (!reply) {
      return { ok: false, reason: "not_found" };
    }
    if (reply.status !== "done") {
      return { ok: false, reason: "not_ready" };
    }

    // 途中で止まった返事が残っていると発言できないので、先に失敗にする
    await tx
      .update(aiReplyMessages)
      .set({ status: "failed" })
      .where(
        and(
          eq(aiReplyMessages.aiReplyId, aiReplyId),
          isStalePending(aiReplyMessages),
        ),
      );

    const [{ sent }] = await tx
      .select({ sent: count() })
      .from(aiReplyMessages)
      .where(
        and(
          eq(aiReplyMessages.aiReplyId, aiReplyId),
          eq(aiReplyMessages.userId, userId),
        ),
      );
    if (sent !== sentCount) {
      return { ok: false, reason: "outdated" };
    }
    if (sent >= MAX_USER_MESSAGES) {
      return { ok: false, reason: "limit" };
    }

    const [pending] = await tx
      .select({ id: aiReplyMessages.id })
      .from(aiReplyMessages)
      .where(
        and(
          eq(aiReplyMessages.aiReplyId, aiReplyId),
          eq(aiReplyMessages.status, "pending"),
        ),
      );
    if (pending) {
      return { ok: false, reason: "busy" };
    }

    const [message] = await tx
      .insert(aiReplyMessages)
      .values({ aiReplyId, role: "user", userId, status: "done", content })
      .returning({ id: aiReplyMessages.id });
    const [replyMessage] = await tx
      .insert(aiReplyMessages)
      .values({ aiReplyId, role: "ai", replyToId: message.id })
      .returning({ id: aiReplyMessages.id });

    return {
      ok: true,
      messageId: message.id,
      replyMessageId: replyMessage.id,
    };
  });
}
