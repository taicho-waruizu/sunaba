"use client";

import { catchError, type ErrorInfo } from "next/error";

function LoadError({ message }: { message: string }, { retry }: ErrorInfo) {
  return (
    <div role="alert" className="flex flex-col items-center gap-2 text-sm">
      <p className="text-destructive">{message}</p>
      <button
        type="button"
        onClick={() => retry()}
        className="rounded-md border px-3 py-1"
      >
        もう一度読み込む
      </button>
    </div>
  );
}

/**
 * 中の読み込みに失敗しても、画面全体をエラーにせず、その部分だけにメッセージを出す。
 * DB が一瞬失敗しただけで、書きかけの投稿まで消えないようにするため。仮の見た目
 */
export const LoadErrorBoundary = catchError(LoadError);
