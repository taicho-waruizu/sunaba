"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

// 仮の見た目。共通のボタン部品ができたら差し替える
export function SignOutButton() {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [hasError, setHasError] = useState(false);

  const handleClick = async () => {
    setIsPending(true);
    setHasError(false);

    // 失敗すると Cookie が残り、proxy.ts が /home に戻すので、ここで止めて知らせる。
    // サーバーのエラーは error で返り、ネットワークのエラーは例外になるので両方を見る
    const succeeded = await authClient
      .signOut()
      .then(({ error }) => !error)
      .catch(() => false);
    if (!succeeded) {
      setIsPending(false);
      setHasError(true);
      return;
    }

    // ブラウザに残ったログイン後の画面のキャッシュを捨ててからトップへ
    router.refresh();
    router.replace("/");
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        className="rounded-md border px-3 py-1 text-sm disabled:opacity-50"
      >
        {isPending ? "ログアウト中…" : "ログアウト"}
      </button>
      {hasError && (
        <p role="alert" className="text-sm text-destructive">
          ログアウトできませんでした。もう一度お試しください。
        </p>
      )}
    </div>
  );
}
