// AI キャラの返信と、返信に続く会話のテーブル。設計は docs/table-design.md を参照。
// テーブル間のリレーションは relations.ts に書く。

import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  bigint,
  check,
  index,
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
  vector,
} from "drizzle-orm/pg-core";
import { user } from "./auth";
import { posts, validContentSql } from "./posts";

/**
 * キャラの識別子。画面に出す名前と性格は src/lib/ai/characters.ts で決める。
 * キャラを変えるたびにマイグレーションが要らないよう、DB の enum にはせず TypeScript の型だけで縛る
 */
export const AI_CHARACTERS = ["praise", "dig", "tsukkomi"] as const;
export type AiCharacter = (typeof AI_CHARACTERS)[number];

/** 返信を作る処理の状態。pending: 考え中、done: 完了、failed: 失敗 */
export const AI_REPLY_STATUSES = ["pending", "done", "failed"] as const;
export type AiReplyStatus = (typeof AI_REPLY_STATUSES)[number];

/** 会話の発言者。user: ユーザーの発言、ai: キャラの返事 */
export const AI_REPLY_MESSAGE_ROLES = ["user", "ai"] as const;
export type AiReplyMessageRole = (typeof AI_REPLY_MESSAGE_ROLES)[number];

// check 制約に書く `'pending', 'done', 'failed'` のような値の一覧
const sqlValues = (values: readonly string[]) =>
  sql.raw(values.map((value) => `'${value}'`).join(", "));

/** 投稿への、AI の最初の返信。1つの投稿に1つだけ作り、キャラはアプリ側でランダムに選ぶ */
export const aiReplies = pgTable(
  "ai_replies",
  {
    id: bigint("id", { mode: "number" })
      .primaryKey()
      .generatedAlwaysAsIdentity(),
    postId: bigint("post_id", { mode: "number" })
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    character: text("character", { enum: AI_CHARACTERS }).notNull(),
    status: text("status", { enum: AI_REPLY_STATUSES })
      .notNull()
      .default("pending"),
    // done のときだけ入る
    content: text("content"),
    // 根拠にした過去の投稿の ID。配列なので外部キーにできず、削除された投稿の ID が残ることがある
    relatedPostIds: bigint("related_post_ids", { mode: "number" })
      .array()
      .notNull()
      .default(sql`'{}'::bigint[]`),
    // 根拠にした、会話での過去の発言(ai_reply_messages)の ID
    relatedMessageIds: bigint("related_message_ids", { mode: "number" })
      .array()
      .notNull()
      .default(sql`'{}'::bigint[]`),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    // 1つの投稿に、同じキャラが2回返信しないようにする
    unique("ai_replies_post_id_character_unique").on(
      table.postId,
      table.character,
    ),
    check(
      "ai_replies_status_valid",
      sql`${table.status} in (${sqlValues(AI_REPLY_STATUSES)})`,
    ),
    check(
      "ai_replies_done_has_content",
      sql`${table.status} <> 'done' or ${table.content} is not null`,
    ),
  ],
);

/** 1つの最初の返信(あるキャラ)に続く会話。ユーザーの発言とキャラの返事を時系列で積む */
export const aiReplyMessages = pgTable(
  "ai_reply_messages",
  {
    id: bigint("id", { mode: "number" })
      .primaryKey()
      .generatedAlwaysAsIdentity(),
    aiReplyId: bigint("ai_reply_id", { mode: "number" })
      .notNull()
      .references(() => aiReplies.id, { onDelete: "cascade" }),
    role: text("role", { enum: AI_REPLY_MESSAGE_ROLES }).notNull(),
    // user の行だけ入る
    userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
    // ai の行だけ入る。キャラが返事をした、ユーザーの発言の ID
    replyToId: bigint("reply_to_id", { mode: "number" }).references(
      (): AnyPgColumn => aiReplyMessages.id,
      { onDelete: "cascade" },
    ),
    status: text("status", { enum: AI_REPLY_STATUSES })
      .notNull()
      .default("pending"),
    // キャラの返事は done になるまで null
    content: text("content"),
    // ユーザーの発言だけに入る。キャラの返事は検索の対象にしない。次元数は posts.embedding と同じ
    embedding: vector("embedding", { dimensions: 1536 }),
    relatedPostIds: bigint("related_post_ids", { mode: "number" })
      .array()
      .notNull()
      .default(sql`'{}'::bigint[]`),
    relatedMessageIds: bigint("related_message_ids", { mode: "number" })
      .array()
      .notNull()
      .default(sql`'{}'::bigint[]`),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    check(
      "ai_reply_messages_role_valid",
      sql`${table.role} in (${sqlValues(AI_REPLY_MESSAGE_ROLES)})`,
    ),
    check(
      "ai_reply_messages_status_valid",
      sql`${table.status} in (${sqlValues(AI_REPLY_STATUSES)})`,
    ),
    // ユーザーの発言: 発言者と本文(1〜280字、空白だけは不可)があり、返事先はなく、いつも done
    check(
      "ai_reply_messages_user_row",
      sql`${table.role} <> 'user' or (
        ${table.userId} is not null
        and ${table.replyToId} is null
        and ${table.status} = 'done'
        and ${table.content} is not null
        and ${validContentSql(table.content)}
      )`,
    ),
    // キャラの返事: 返事先があり、発言者はなく、done なら本文がある
    check(
      "ai_reply_messages_ai_row",
      sql`${table.role} <> 'ai' or (
        ${table.replyToId} is not null
        and ${table.userId} is null
        and (${table.status} <> 'done' or ${table.content} is not null)
      )`,
    ),
    // 会話を順番に読み出す
    index("ai_reply_messages_ai_reply_id_id_idx").on(table.aiReplyId, table.id),
    // 1人が1つの会話で何回発言したかを数える(3往復まで)。ユーザーを消したときのカスケードにも使う
    index("ai_reply_messages_user_id_ai_reply_id_idx").on(
      table.userId,
      table.aiReplyId,
    ),
    // 1つの発言に、キャラの返事は1つまで。発言を消したときのカスケードにも使う
    uniqueIndex("ai_reply_messages_reply_to_id_idx").on(table.replyToId),
    // 1つの会話で、考え中のキャラの返事は1つまで(連打や同時の発言で返事が重ならないように)。
    // 考え中のまま2分たった行は、次の発言を入れる前に failed にする(docs/table-design.md)
    uniqueIndex("ai_reply_messages_one_pending_idx")
      .on(table.aiReplyId)
      .where(sql`${table.status} = 'pending'`),
  ],
);
