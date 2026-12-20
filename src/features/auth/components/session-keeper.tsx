"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { authClient } from "@/lib/auth-client";

/**
 * ログイン後の画面で、ブラウザからセッションを確認し続ける。何も表示しない。
 *
 * - Server Component からは Cookie を書けないため、getCurrentUser()(src/lib/session.ts)では
 *   disableRefresh でセッションの期限を延ばさない。ブラウザから /api/auth/get-session を呼ぶと、
 *   1日以上たったセッションは DB と Cookie の両方の期限が延びる
 * - タブに戻ったときや、別のタブでログアウトしたときにも確認し直す。
 *   セッションがなくなっていたら画面を読み直し、proxy.ts にトップへ戻してもらう
 */
export function SessionKeeper() {
  const router = useRouter();
  const { data, isPending, error } = authClient.useSession();

  // 通信に失敗しただけのとき(error がある)は、ログアウトとはみなさない
  const isSignedOut = !isPending && !error && data === null;

  useEffect(() => {
    if (isSignedOut) {
      router.refresh();
    }
  }, [isSignedOut, router]);

  return null;
}
