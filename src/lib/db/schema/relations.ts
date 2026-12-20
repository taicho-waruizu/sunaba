// テーブル間のリレーション(drizzle-orm の relations())はすべてこのファイルに集約する。
//
// 理由: リレーションを各ドメインのスキーマファイルに分散させると、
// ファイル同士が互いを import し合って循環参照が起きやすいため。
// 各ドメインのファイル(posts.ts など)にはテーブル定義だけを書き、
// リレーションはこのファイルで各テーブルを import して定義する。

import { relations } from "drizzle-orm";
import { aiReplies, aiReplyMessages } from "./ai-replies";
import { account, session, user } from "./auth";
import { posts } from "./posts";

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  posts: many(posts),
  aiReplyMessages: many(aiReplyMessages),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, { fields: [session.userId], references: [user.id] }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, { fields: [account.userId], references: [user.id] }),
}));

export const postsRelations = relations(posts, ({ one, many }) => ({
  user: one(user, { fields: [posts.userId], references: [user.id] }),
  aiReplies: many(aiReplies),
}));

export const aiRepliesRelations = relations(aiReplies, ({ one, many }) => ({
  post: one(posts, { fields: [aiReplies.postId], references: [posts.id] }),
  messages: many(aiReplyMessages),
}));

export const aiReplyMessagesRelations = relations(
  aiReplyMessages,
  ({ one, many }) => ({
    aiReply: one(aiReplies, {
      fields: [aiReplyMessages.aiReplyId],
      references: [aiReplies.id],
    }),
    // ユーザーの発言だけ。キャラの返事では null
    user: one(user, {
      fields: [aiReplyMessages.userId],
      references: [user.id],
    }),
    // キャラの返事から、返事をしたユーザーの発言へ
    replyTo: one(aiReplyMessages, {
      fields: [aiReplyMessages.replyToId],
      references: [aiReplyMessages.id],
      relationName: "reply",
    }),
    // ユーザーの発言から、それへのキャラの返事へ
    replies: many(aiReplyMessages, { relationName: "reply" }),
  }),
);
