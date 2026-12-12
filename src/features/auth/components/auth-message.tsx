"use client";

import { useSearchParams } from "next/navigation";

// トップページに戻ってきた理由を表示する。
// useSearchParams を使うので、呼び出す側で <Suspense> の中に置く
export function AuthMessage() {
  const searchParams = useSearchParams();

  if (searchParams.get("session") === "expired") {
    return (
      <p className="text-sm text-muted-foreground">
        ログインの有効期限が切れました。もう一度ログインしてください。
      </p>
    );
  }

  if (searchParams.has("error")) {
    return (
      <p className="text-sm text-destructive">
        ログインに失敗しました。もう一度お試しください。
      </p>
    );
  }

  return null;
}
