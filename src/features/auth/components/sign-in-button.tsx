"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

// 仮の見た目。共通のボタン部品ができたら差し替える
export function SignInButton() {
  const [isPending, setIsPending] = useState(false);

  const handleClick = async () => {
    setIsPending(true);
    // 成功すると GitHub に移動するので、ここで isPending は戻さない
    const { error } = await authClient.signIn.social({
      provider: "github",
      callbackURL: "/home",
      // 失敗したときは /?error=... に戻る
      errorCallbackURL: "/",
    });
    if (error) {
      setIsPending(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
    >
      {isPending ? "GitHub に移動中…" : "GitHubでログイン"}
    </button>
  );
}
