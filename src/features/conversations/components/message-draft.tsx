"use client";

import { createContext, type ReactNode, use, useState } from "react";

type MessageDraft = {
  draft: string;
  setDraft: (draft: string) => void;
};

const MessageDraftContext = createContext<MessageDraft | null>(null);

/**
 * 会話の入力中の文を持つ。
 * 会話の読み込みに失敗するとフォームごとエラー表示に替わるので、
 * 入力中の文が消えないように、LoadErrorBoundary の外側に置く。
 */
export function MessageDraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState("");

  return (
    <MessageDraftContext value={{ draft, setDraft }}>
      {children}
    </MessageDraftContext>
  );
}

export function useMessageDraft(): MessageDraft {
  const value = use(MessageDraftContext);
  if (!value) {
    throw new Error("MessageDraftProvider の中で使ってください。");
  }
  return value;
}
