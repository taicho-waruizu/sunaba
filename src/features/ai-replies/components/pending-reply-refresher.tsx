"use client";

import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";

const REFRESH_INTERVAL_MS = 2_000;

/**
 * 考え中の返信がある間だけ置いて、画面を読み直し続ける。何も表示しない。
 * 返信は投稿のあとに作られ、できても画面には伝わらないため。
 * 2分たった返信は failed として読み出されるので、ずっと続くことはない。
 */
export function PendingReplyRefresher() {
  const router = useRouter();
  const [isRefreshing, startTransition] = useTransition();

  // 前の読み直しが終わってから、次の読み直しを予約する。
  // 終わる前に次を始めると途中の結果が捨てられ、回線が遅いといつまでも画面が変わらない
  useEffect(() => {
    if (isRefreshing) {
      return;
    }
    const timer = setTimeout(() => {
      startTransition(() => router.refresh());
    }, REFRESH_INTERVAL_MS);
    return () => clearTimeout(timer);
  }, [isRefreshing, router]);

  return null;
}
