"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

export function SignInButton() {
  const [isPending, setIsPending] = useState(false);
  const [hasError, setHasError] = useState(false);

  // GitHub の画面からブラウザの「戻る」で戻ると、ページが移動前の状態のまま復元される
  // (bfcache)ことがある。ボタンが無効のまま残らないように、ここで戻す
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setIsPending(false);
      }
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  const handleClick = async () => {
    setIsPending(true);
    setHasError(false);
    // URL の ?error=... を消して、AuthMessage に残っている前回のメッセージを消す
    window.history.replaceState(null, "", window.location.pathname);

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
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        className="h-13 w-full cursor-pointer rounded-xl bg-primary font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-default disabled:opacity-50"
      >
        {isPending ? "GitHub に移動中…" : "GitHubでつづける"}
      </button>
      {hasError && (
        <p role="alert" className="text-sm text-destructive">
          ログインに失敗しました。もう一度お試しください。
        </p>
      )}
    </div>
  );
}
