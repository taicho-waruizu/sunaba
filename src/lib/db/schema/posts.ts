// 投稿のテーブル。設計は docs/table-design.md を参照。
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
  vector,
} from "drizzle-orm/pg-core";
import { user } from "./auth";

/** 投稿の最大文字数。DB の check 制約とアプリの入力チェックでそろえる */
export const POST_MAX_LENGTH = 280;

/**
 * 投稿と会話の発言の本文が満たす条件(check 制約に使う)。1〜280字で、空白だけではないこと。
 * - 文字数は char_length で数える。アプリ側は [...content].length でそろえる
 * - 半角スペース・タブ・改行・全角スペースを取り除いて、何も残らなければ空白だけとみなす。
 *   見えない文字(ゼロ幅スペースなど)は通るので、アプリ側で弾く(docs/table-design.md の「本文のルール」)
 */
export const validContentSql = (content: AnyPgColumn) => sql`(
  char_length(${content}) between 1 and ${sql.raw(String(POST_MAX_LENGTH))}
  and btrim(${content}, ' ' || chr(9) || chr(10) || chr(13) || chr(12288)) <> ''
)`;

export const posts = pgTable(
  "posts",
  {
    id: bigint("id", { mode: "number" })
      .primaryKey()
      .generatedAlwaysAsIdentity(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
    // 次元数は src/lib/ai/models.ts の EMBEDDING_DIMENSIONS と必ずそろえる。
    // models.ts は server-only なので drizzle-kit から読み込めず、ここでは数字で書く
    embedding: vector("embedding", { dimensions: 1536 }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    check("posts_content_valid", validContentSql(table.content)),
    // 新しい順でも使えるように昇順で作る(逆向きに読める)。
    // .desc() を付けると DESC NULLS LAST になり、ORDER BY created_at DESC の並び替えに使われない
    index("posts_user_id_created_at_idx").on(table.userId, table.createdAt),
  ],
);
