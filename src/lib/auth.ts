import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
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
  // Server Action からログアウトなどで Cookie を書けるようにする。
  // ドキュメントの指定どおり plugins の最後に置く
  plugins: [nextCookies()],
});
