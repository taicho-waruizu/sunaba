import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "@/lib/auth";

export type CurrentUser = {
  id: string;
  name: string;
  image: string | null;
};

/**
 * ログイン中のユーザーを返す。ログインしていなければ期限切れの処理へ移動する。
 *
 * - Cache Components ではセッションを読むと静的に作れないため、
 *   呼び出すコンポーネントは <Suspense> の中に置く
 * - ログイン状態が古いまま表示されないよう、'use cache' は使わない。
 *   React の cache() で、1つのリクエストの中で何度呼んでも DB を読むのは1回にする
 * - 画面に必要な項目だけを返し、セッションそのものはクライアントに渡さない
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser> => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    // Server Component からは Cookie を消せないので、
    // Cookie を消す Route Handler(src/app/api/session/expired/route.ts)を経由してトップに戻す
    redirect("/api/session/expired");
  }

  const { id, name, image } = session.user;
  return { id, name, image: image ?? null };
});
