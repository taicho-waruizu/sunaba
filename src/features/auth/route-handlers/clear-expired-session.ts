import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

/**
 * セッションが切れたときに、残った Cookie を消してからトップページに戻す。
 * getCurrentUser()(src/lib/session.ts)がここへ移動させる。
 *
 * Cookie が残ったままだと、proxy.ts が / から /home に戻してしまい、
 * / と /home を行き来し続けてしまう。
 */
export async function clearExpiredSession() {
  const requestHeaders = await headers();
  const session = await auth.api.getSession({
    headers: requestHeaders,
    // ここでは Cookie を延ばせないので、DB の期限だけが延びないようにする
    query: { disableRefresh: true },
  });

  // 別のタブで入り直したなどで、まだ有効なセッションがあれば何もしない
  // (GET で誰でも開ける URL なので、有効なセッションは消さない)
  if (session) {
    redirect("/home");
  }

  // getSession は、署名が正しくない Cookie のときは Cookie を消さないので、
  // signOut で Better Auth の Cookie をまとめて消す
  const { headers: signOutHeaders } = await auth.api.signOut({
    headers: requestHeaders,
    returnHeaders: true,
  });

  const response = new Response(null, {
    status: 307,
    headers: { Location: "/?session=expired" },
  });
  for (const cookie of signOutHeaders.getSetCookie()) {
    response.headers.append("Set-Cookie", cookie);
  }
  return response;
}
