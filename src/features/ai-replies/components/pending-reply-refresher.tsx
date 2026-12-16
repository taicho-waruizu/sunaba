"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const REFRESH_INTERVAL_MS = 2_000;

/**
 * 考え中の返信がある間だけ置いて、画面を読み直し続ける。何も表示しない。
 * 返信は投稿のあとに作られ、できても画面には伝わらないため。
 * 2分たった返信は failed として読み出されるので、ずっと続くことはない。
 */
export function PendingReplyRefresher() {
  const router = useRouter();

  useEffect(() => {
    const timer = setInterval(() => router.refresh(), REFRESH_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [router]);

  return null;
}
