"use client";

import { startTransition, useActionState } from "react";
import {
  type SendMessageState,
  sendMessage,
} from "@/features/conversations/actions/send-message";
import { useMessageDraft } from "@/features/conversations/components/message-draft";
import { isBlank, parseContent } from "@/lib/post-content";

const initialState: SendMessageState = { status: "idle" };

// 仮の見た目。本番の画面ができたら差し替える。MessageDraftProvider の中に置く
export function MessageForm({
  aiReplyId,
  sentCount,
  isWaiting,
}: {
  aiReplyId: number;
  /** 今の画面に出ている、ユーザーの発言の数。古い画面から送られたことに気づくために一緒に送る */
  sentCount: number;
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
      <textarea
        name="content"
        aria-label="発言"
        rows={3}
        // 送信が終わると入力欄を空にするので、送信中に書いた文が消えないように止める
        readOnly={isPending}
        placeholder="返事を書く"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        className="w-full rounded-md border p-3"
      />
      {state.status === "error" && (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={isPending || isWaiting || isBlank(draft)}
        className="self-end rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
      >
        {isPending ? "送信中…" : "送る"}
      </button>
    </form>
  );
}
