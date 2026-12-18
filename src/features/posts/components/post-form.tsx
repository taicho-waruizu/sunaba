"use client";

import { useActionState, useRef, useState } from "react";
import {
  type CreatePostState,
  createPost,
} from "@/features/posts/actions/create-post";
import {
  isBodyBlank,
  POST_TAGS,
  type PostTag,
  toggleTag,
} from "@/features/posts/tags";
import { parseContent } from "@/lib/post-content";

const initialState: CreatePostState = { status: "idle" };

/**
 * createPost の結果を受け取れなかったときも、エラー画面にせず本文をフォームに残す。
 * 通信の失敗や、Cookie がなくなって proxy.ts に止められたときにここへ来る。
 */
async function submitPost(
  previousState: CreatePostState,
  formData: FormData,
): Promise<CreatePostState> {
  // 空や文字数オーバーはサーバーに送る前に知らせる。サーバー側でも同じ確認をする
  const parsed = parseContent(formData.get("content"));
  if (!parsed.ok || isBodyBlank(parsed.content)) {
    return {
      status: "error",
      message: parsed.ok ? "本文を入力してください。" : parsed.message,
      content: String(formData.get("content") ?? ""),
    };
  }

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

export function PostForm() {
  const [state, formAction, isPending] = useActionState(
    submitPost,
    initialState,
  );
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  // 本文が空(タグだけのときも)のあいだは投稿ボタンを押せなくする
  const [isEmpty, setIsEmpty] = useState(true);

  // 送信が終わるとフォームが defaultValue に戻るので、それに合わせて空かどうかを直す
  const [prevState, setPrevState] = useState(state);
  if (state !== prevState) {
    setPrevState(state);
    setIsEmpty(state.status === "error" ? isBodyBlank(state.content) : true);
  }

  // タグは本文の先頭に書き込む。送信後にフォームが空になったときも一緒に消える
  function handleTagClick(tag: PostTag) {
    const textarea = textareaRef.current;
    if (!textarea || isPending) {
      return;
    }
    textarea.value = toggleTag(textarea.value, tag);
    setIsEmpty(isBodyBlank(textarea.value));
    textarea.focus();
    textarea.setSelectionRange(textarea.value.length, textarea.value.length);
  }

  return (
    <form action={formAction} className="flex w-full flex-col gap-3">
      <label
        htmlFor="post-content"
        className="text-[0.8125rem] font-bold text-muted-foreground"
      >
        今日のひとこと
      </label>
      {/* 送信するとフォームは空になる。失敗したときは defaultValue で本文を戻す */}
      <textarea
        ref={textareaRef}
        id="post-content"
        name="content"
        rows={2}
        // 投稿が終わるとフォームが空になるので、送信中に書いた文が消えないように止める
        readOnly={isPending}
        onChange={(event) => setIsEmpty(isBodyBlank(event.target.value))}
        placeholder="今日なにした? 1行でもOK"
        defaultValue={state.status === "error" ? state.content : ""}
        className="w-full resize-none rounded-2xl border border-muted-foreground/25 bg-white px-4 py-3 text-[0.9375rem] leading-relaxed placeholder:text-muted-foreground/70 focus:border-accent-foreground focus:outline-none"
      />
      {state.status === "error" && (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      )}
      <div className="flex items-center gap-2">
        <div className="flex flex-1 flex-wrap gap-1.5">
          {POST_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => handleTagClick(tag)}
              disabled={isPending}
              className="rounded-full border border-muted-foreground/25 bg-white px-3 py-1 text-[0.8125rem] text-muted-foreground transition-colors hover:bg-muted-foreground/10 disabled:opacity-50"
            >
              #{tag}
            </button>
          ))}
        </div>
        <button
          type="submit"
          disabled={isPending || isEmpty}
          className="shrink-0 rounded-xl bg-accent-foreground px-5 py-2.5 text-[0.9375rem] font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {isPending ? "投稿中…" : "投稿する"}
        </button>
      </div>
    </form>
  );
}
