"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

// 仮の見た目。共通のボタン部品ができたら差し替える
export function SignOutButton() {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  const handleClick = async () => {
    setIsPending(true);
    await authClient.signOut();
    // ブラウザに残ったログイン後の画面のキャッシュを捨ててからトップへ
    router.refresh();
    router.replace("/");
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      className="rounded-md border px-3 py-1 text-sm disabled:opacity-50"
    >
      ログアウト
    </button>
  );
}
