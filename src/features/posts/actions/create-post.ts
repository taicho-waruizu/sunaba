"use server";

import { refresh } from "next/cache";
import { after } from "next/server";
import { generateFirstReply } from "@/features/ai-replies/generate-first-reply";
import { insertPost } from "@/features/posts/data/insert-post";
import { isBodyBlank } from "@/features/posts/tags";
import { logError } from "@/lib/log-error";
import { parseContent } from "@/lib/post-content";
import { type CurrentUser, getOptionalUser } from "@/lib/session";

export type CreatePostState =
  | { status: "idle" }
  | { status: "success"; postId: number }
  // content は、送信でフォームが空になっても書いた本文を戻せるように返す
  | { status: "error"; message: string; content: string };

const SAVE_FAILED_MESSAGE =
  "投稿できませんでした。時間をおいてもう一度お試しください。";

/** 投稿する。フォームから useActionState で呼び、本文は content という名前で送る */
export async function createPost(
  _previousState: CreatePostState,
  formData: FormData,
): Promise<CreatePostState> {
  const input = formData.get("content");
  const content = typeof input === "string" ? input : "";

  let user: CurrentUser | null;
  try {
    user = await getOptionalUser();
  } catch (error) {
    logError("ログインの確認に失敗しました", error);
    return { status: "error", message: SAVE_FAILED_MESSAGE, content };
  }
  // トップに移動すると書いた本文が消えるので、移動せずにエラーを返す
  if (!user) {
    return {
      status: "error",
      message:
        "ログインの有効期限が切れました。本文をコピーしてから、ログインし直してください。",
      content,
    };
  }

  const parsed = parseContent(input);
  if (!parsed.ok) {
    return { status: "error", message: parsed.message, content };
  }
  // 「#学んだ 」のようにタグだけの投稿は、中身がないので受け付けない
  if (isBodyBlank(parsed.content)) {
    return { status: "error", message: "本文を入力してください。", content };
  }

  let inserted: Awaited<ReturnType<typeof insertPost>>;
  try {
    inserted = await insertPost(user.id, parsed.content);
  } catch (error) {
    logError("投稿の保存に失敗しました", error);
    return {
      status: "error",
      message: SAVE_FAILED_MESSAGE,
      content: parsed.content,
    };
  }

  const { postId, character } = inserted;

  // キャラの返信は時間がかかるので、画面を返したあとに作る
  after(() =>
    generateFirstReply(
      { id: postId, userId: user.id, content: parsed.content },
      character,
    ),
  );

  // 今の画面を読み直して、新しい投稿を表示する
  refresh();
  return { status: "success", postId };
}
