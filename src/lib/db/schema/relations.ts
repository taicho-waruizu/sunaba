// テーブル間のリレーション(drizzle-orm の relations())はすべてこのファイルに集約する。
//
// 理由: リレーションを各ドメインのスキーマファイルに分散させると、
// ファイル同士が互いを import し合って循環参照が起きやすいため。
// 各ドメインのファイル(posts.ts など)にはテーブル定義だけを書き、
// リレーションはこのファイルで各テーブルを import して定義する。

import { relations } from "drizzle-orm";
import { account, session, user } from "./auth";

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, { fields: [session.userId], references: [user.id] }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, { fields: [account.userId], references: [user.id] }),
}));
