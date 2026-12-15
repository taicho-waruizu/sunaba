"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

// 仮の見た目。共通のボタン部品ができたら差し替える
export function SignInButton() {
  const [isPending, setIsPending] = useState(false);
  const [hasError, setHasError] = useState(false);

  const handleClick = async () => {
    setIsPending(true);
    setHasError(false);

    // サーバーのエラーは error で返り、ネットワークのエラーは例外になるので両方を見る
    const succeeded = await authClient.signIn
      .social({
        provider: "github",
        callbackURL: "/home",
        // GitHub に移動した後で失敗したときは /?error=... に戻る
        errorCallbackURL: "/",
      })
      .then(({ error }) => !error)
      .catch(() => false);

    // 成功すると GitHub に移動するので、isPending を戻すのは失敗したときだけ
    if (!succeeded) {
      setIsPending(false);
      setHasError(true);
    }
  };

  return (
    <div className="flex flex-col items-center gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
      >
        {isPending ? "GitHub に移動中…" : "GitHubでログイン"}
      </button>
      {hasError && (
        <p role="alert" className="text-sm text-destructive">
          ログインに失敗しました。もう一度お試しください。
        </p>
      )}
    </div>
  );
}
