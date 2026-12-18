"use client";

import { startTransition, useActionState } from "react";
import { SendIcon } from "@/components/icons";
import {
  type SendMessageState,
  sendMessage,
} from "@/features/conversations/actions/send-message";
import { useMessageDraft } from "@/features/conversations/components/message-draft";
import { isBlank, parseContent } from "@/lib/post-content";

const initialState: SendMessageState = { status: "idle" };

// スレッドの画面の下に置く入力欄。MessageDraftProvider の中に置く
export function MessageForm({
  aiReplyId,
  character,
  sentCount,
  remainingMessages,
  isWaiting,
}: {
  aiReplyId: number;
  /** 会話しているキャラの名前。入力欄の案内に使う */
  character: string;
  /** 今の画面に出ている、ユーザーの発言の数。古い画面から送られたことに気づくために一緒に送る */
  sentCount: number;
  /** あと何回発言できるか */
  remainingMessages: number;
  /** キャラの返事を待っているか。待っている間は送れない */
  isWaiting: boolean;
}) {
  const { draft, setDraft } = useMessageDraft();

  const submitMessage = async (
    previousState: SendMessageState,
    formData: FormData,
  ): Promise<SendMessageState> => {
    // 空や文字数オーバーはサーバーに送る前に知らせる。サーバー側でも同じ確認をする
    const parsed = parseContent(formData.get("content"));
    if (!parsed.ok) {
      return { status: "error", message: parsed.message };
    }

    try {
      const result = await sendMessage(previousState, formData);
      if (result.status === "success") {
        // 発言が画面に出るのと同時に入力欄を空にする
        startTransition(() => setDraft(""));
      }
      return result;
    } catch {
      // 結果を受け取れなかったときも、エラー画面にせず本文をフォームに残す。
      // 保存されたあとに通信が切れた可能性もあるので、先に会話を見てもらう
      return {
        status: "error",
        message:
          "送信できたか確認できませんでした。画面を読み込み直す前に本文をコピーし、会話になければもう一度送ってください。",
      };
    }
  };
  const [state, formAction, isPending] = useActionState(
    submitMessage,
    initialState,
  );

  return (
    <form action={formAction} className="flex w-full flex-col gap-2">
      <input type="hidden" name="aiReplyId" value={aiReplyId} />
      <input type="hidden" name="sentCount" value={sentCount} />
      {state.status === "error" && (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      )}
      <div className="flex items-end gap-2.5">
        <textarea
          name="content"
          aria-label={`${character}への返事`}
          aria-describedby="message-form-remaining"
          rows={1}
          // 送信が終わると入力欄を空にするので、送信中に書いた文が消えないように止める
          readOnly={isPending}
          placeholder={`${character}に返事する`}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          className="field-sizing-content max-h-36 min-h-12 flex-1 resize-none rounded-3xl border border-muted-foreground/25 bg-white px-5 py-3 text-[0.9375rem] leading-normal placeholder:text-muted-foreground/70 focus:border-accent-foreground focus:outline-none"
        />
        <button
          type="submit"
          aria-label={isPending ? "送信中" : "送る"}
          disabled={isPending || isWaiting || isBlank(draft)}
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent-foreground text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          <SendIcon className="size-5" />
        </button>
      </div>
      <p
        id="message-form-remaining"
        className="px-2 text-xs text-muted-foreground"
      >
        あと{remainingMessages}回話せます
      </p>
    </form>
  );
}
