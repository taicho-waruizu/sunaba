import { getSessionCookie } from "better-auth/cookies";
import { type NextRequest, NextResponse } from "next/server";

// ログイン状態で / と /home を振り分ける。
// ここでは Cookie があるかだけを見る(中身が有効かは確かめない)。
// 本当の確認は getCurrentUser()(src/lib/session.ts)で行う
export function proxy(request: NextRequest) {
  const hasSessionCookie = getSessionCookie(request) !== null;
  const { pathname, searchParams } = request.nextUrl;

  // ログイン済みでトップに来たらタイムラインへ。
  // ただし getCurrentUser() がセッション切れで戻してきたとき(?session=expired)は、
  // Cookie が残っていても戻さない(/ と /home を行き来し続けるのを防ぐ)
  if (
    pathname === "/" &&
    hasSessionCookie &&
    searchParams.get("session") !== "expired"
  ) {
    return NextResponse.redirect(new URL("/home", request.url));
  }

  // 未ログインでログイン後の画面に来たらトップへ
  if (pathname !== "/" && !hasSessionCookie) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // ログイン後の画面を増やしたらここに足す
  matcher: ["/", "/home/:path*", "/posts/:path*", "/me/:path*"],
};
