"use client";

import { useActionState } from "react";
import {
  type CreatePostState,
  createPost,
} from "@/features/posts/actions/create-post";

const initialState: CreatePostState = { status: "idle" };

/**
 * createPost の結果を受け取れなかったときも、エラー画面にせず本文をフォームに残す。
 * 通信の失敗や、Cookie がなくなって proxy.ts に止められたときにここへ来る。
 */
async function submitPost(
  previousState: CreatePostState,
  formData: FormData,
): Promise<CreatePostState> {
  try {
    return await createPost(previousState, formData);
  } catch {
    return {
      status: "error",
      // 保存されたあとに通信が切れた可能性もあるので、先に一覧を見てもらう
      message:
        "投稿できたか確認できませんでした。本文をコピーして画面を読み込み直し、一覧になければもう一度投稿してください。",
      content: String(formData.get("content") ?? ""),
    };
  }
}

// 仮の見た目。本番の画面ができたら差し替える
export function PostForm() {
  const [state, formAction, isPending] = useActionState(
    submitPost,
    initialState,
  );

  return (
    <form action={formAction} className="flex w-full flex-col gap-2">
      {/* 送信するとフォームは空になる。失敗したときは defaultValue で本文を戻す */}
      <textarea
        name="content"
        aria-label="本文"
        rows={4}
        // 投稿が終わるとフォームが空になるので、送信中に書いた文が消えないように止める
        readOnly={isPending}
        placeholder="今日やったことを書く"
        defaultValue={state.status === "error" ? state.content : ""}
        className="w-full rounded-md border p-3"
      />
      {state.status === "error" && (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={isPending}
        className="self-end rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
      >
        {isPending ? "投稿中…" : "投稿する"}
      </button>
    </form>
  );
}
