import "server-only";
import { type SQL, sql } from "drizzle-orm";
import type {
  AiReplyStatus,
  aiReplies,
  aiReplyMessages,
} from "@/lib/db/schema";

// 考え中のまま2分たった返信の扱い。docs/table-design.md の「考え中のまま止まった返信」を参照。
// アプリと DB の時計のずれに影響されないよう、DB の時刻で比べる

type ReplyTable = typeof aiReplies | typeof aiReplyMessages;

/** 考え中のまま2分たった行か */
export function isStalePending(table: ReplyTable): SQL<boolean> {
  return sql<boolean>`(${table.status} = 'pending' and ${table.updatedAt} < now() - interval '2 minutes')`;
}

/** 読み出すときの状態。考え中のまま2分たった行は failed として返す(DB の値は変えない) */
export function currentStatus(table: ReplyTable): SQL<AiReplyStatus> {
  return sql<AiReplyStatus>`case when ${isStalePending(table)} then 'failed' else ${table.status} end`;
}
