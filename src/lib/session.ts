import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export type CurrentUser = {
  id: string;
  name: string;
  image: string | null;
};

/**
 * ログイン中のユーザーを返す。ログインしていなければトップページへ移動する。
 *
 * - Cache Components ではセッションを読むと静的に作れないため、
 *   呼び出すコンポーネントは <Suspense> の中に置く
 * - 'use cache: private' でブラウザ側にだけキャッシュする(サーバーには残らない)
 * - 画面に必要な項目だけを返し、セッションそのものはクライアントに渡さない
 */
export async function getCurrentUser(): Promise<CurrentUser> {
  "use cache: private";

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    // Cookie だけ残ってセッションが切れている場合、proxy.ts が / から /home に戻してしまう。
    // そうならないよう、印を付けてトップに戻す
    redirect("/?session=expired");
  }

  const { id, name, image } = session.user;
  return { id, name, image: image ?? null };
}
