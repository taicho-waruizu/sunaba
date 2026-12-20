import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/lib/db/client";
import * as schema from "@/lib/db/schema";
import { env } from "@/lib/env";

export const auth = betterAuth({
  // process.env を直接読まず、検証済みの env から渡す
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  database: drizzleAdapter(db, { provider: "pg", schema }),
  // ログインは GitHub だけ(メールとパスワードは使わない)
  socialProviders: {
    github: {
      clientId: env.GITHUB_CLIENT_ID,
      clientSecret: env.GITHUB_CLIENT_SECRET,
    },
  },
  account: {
    // GitHub のアクセストークンを暗号化して account テーブルに保存する(既定は平文)。
    // 鍵は BETTER_AUTH_SECRET から作られるので、secret を変えると既存のトークンは読めなくなる
    encryptOAuthTokens: true,
  },
  // nextCookies プラグインは入れない。入れると、Server Action で getSession を呼んだだけで
  // 期限切れの Cookie が消され、Next.js がページを作り直してトップに移動し、入力中の本文が消える。
  // サーバーで Cookie を変えるときは、returnHeaders で受け取った Set-Cookie を自分で返す
  // (例: src/features/auth/route-handlers/clear-expired-session.ts)
});
