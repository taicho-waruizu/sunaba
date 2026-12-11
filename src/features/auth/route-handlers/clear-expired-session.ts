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
  const session = await auth.api.getSession({ headers: requestHeaders });

  // 別のタブで入り直したなどで、まだ有効なセッションがあれば何もしない
  // (GET で誰でも開ける URL なので、有効なセッションは消さない)
  if (session) {
    redirect("/home");
  }

  // getSession は、署名が正しくない Cookie のときは Cookie を消さないので、
  // signOut で Better Auth の Cookie をまとめて消す
  await auth.api.signOut({ headers: requestHeaders });
  redirect("/?session=expired");
}
