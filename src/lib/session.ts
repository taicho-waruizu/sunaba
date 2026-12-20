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
 * ログイン中のユーザーを返す。ログインしていなければ null を返す。
 * Server Action では、移動すると入力中の本文が消えてしまうので、こちらを使ってエラーを返す。
 *
 * - Cache Components ではセッションを読むと静的に作れないため、
 *   呼び出すコンポーネントは <Suspense> の中に置く
 * - ログイン状態が古いまま表示されないよう、'use cache' は使わない。
 *   React の cache() で、1つのリクエストの中で何度呼んでも DB を読むのは1回にする
 * - 画面に必要な項目だけを返し、セッションそのものはクライアントに渡さない
 */
export const getOptionalUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await auth.api.getSession({
    headers: await headers(),
    // Server Component からは Cookie を書けないので、ここでは期限を延ばさない。
    // 延ばすと DB の期限だけが延びて Cookie は延びず、Cookie が先に切れてしまう。
    // 延長は SessionKeeper(ブラウザから get-session を呼ぶ)に任せる
    query: { disableRefresh: true },
  });
  if (!session) {
    return null;
  }

  const { id, name, image } = session.user;
  return { id, name, image: image ?? null };
});

/** 画面(Server Component)用。ログインしていなければ期限切れの処理へ移動する */
export async function getCurrentUser(): Promise<CurrentUser> {
  const user = await getOptionalUser();
  if (!user) {
    // Server Component からは Cookie を消せないので、
    // Cookie を消す Route Handler(src/app/api/session/expired/route.ts)を経由してトップに戻す
    redirect("/api/session/expired");
  }
  return user;
}
