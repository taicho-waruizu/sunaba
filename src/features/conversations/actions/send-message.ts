"use server";

import { refresh } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import {
  type InsertMessageResult,
  insertMessage,
  MAX_USER_MESSAGES,
} from "@/features/conversations/data/insert-message";
import { generateMessageReply } from "@/features/conversations/generate-message-reply";
import { logError } from "@/lib/log-error";
import { parseContent } from "@/lib/post-content";
import { type CurrentUser, getOptionalUser } from "@/lib/session";

export type SendMessageState =
  | { status: "idle" }
  | { status: "success" }
  | { status: "error"; message: string };

const SAVE_FAILED_MESSAGE =
  "送信できませんでした。時間をおいてもう一度お試しください。";

const REJECTED_MESSAGES: Record<
  Extract<InsertMessageResult, { ok: false }>["reason"],
  string
> = {
  // ほかの人の投稿でも、存在しないときと同じメッセージにする
  not_found: "この会話は見つかりませんでした。",
  not_ready: "この返信とは会話できません。",
  outdated:
    "この発言はもう送られているか、別の画面から先に発言がありました。会話を確認してから送ってください。",
  busy: "前の返事を考え中です。返事が届いてから送ってください。",
  limit: `この会話で発言できるのは${MAX_USER_MESSAGES}回までです。`,
};

const aiReplyIdSchema = z.coerce.number().int().positive();
const sentCountSchema = z.coerce.number().int().nonnegative();

/**
 * 会話に発言する。フォームから useActionState で呼ぶ。
 * 本文は content、会話する返信の ID は aiReplyId、画面に出ている自分の発言の数は sentCount という名前で送る
 */
export async function sendMessage(
  _previousState: SendMessageState,
  formData: FormData,
): Promise<SendMessageState> {
  const fail = (message: string): SendMessageState => ({
    status: "error",
    message,
  });

  let user: CurrentUser | null;
  try {
    user = await getOptionalUser();
  } catch (error) {
    logError("ログインの確認に失敗しました", error);
    return fail(SAVE_FAILED_MESSAGE);
  }
  // トップに移動すると書いた本文が消えるので、移動せずにエラーを返す
  if (!user) {
    return fail(
      "ログインの有効期限が切れました。本文をコピーしてから、ログインし直してください。",
    );
  }

  const aiReplyId = aiReplyIdSchema.safeParse(formData.get("aiReplyId"));
  if (!aiReplyId.success) {
    return fail(REJECTED_MESSAGES.not_found);
  }
  const sentCount = sentCountSchema.safeParse(formData.get("sentCount"));
  if (!sentCount.success) {
    return fail(SAVE_FAILED_MESSAGE);
  }
  const parsed = parseContent(formData.get("content"));
  if (!parsed.ok) {
    return fail(parsed.message);
  }

  const message = {
    userId: user.id,
    aiReplyId: aiReplyId.data,
    content: parsed.content,
  };
  let result: InsertMessageResult;
  try {
    result = await insertMessage({ ...message, sentCount: sentCount.data });
  } catch (error) {
    logError("発言の保存に失敗しました", error);
    return fail(SAVE_FAILED_MESSAGE);
  }
  if (!result.ok) {
    // 画面が古いと断られた理由がわからないので、会話を最新にする。
    // 会話が見つからないときは、フォームが消えてメッセージを出せなくなるので読み直さない
    if (result.reason !== "not_found") {
      refresh();
    }
    return fail(REJECTED_MESSAGES[result.reason]);
  }

  // キャラの返事は時間がかかるので、画面を返したあとに作る
  const { messageId, replyMessageId } = result;
  after(() => generateMessageReply({ ...message, messageId, replyMessageId }));

  // 今の画面を読み直して、発言と「考え中」を表示する
  refresh();
  return { status: "success" };
}
