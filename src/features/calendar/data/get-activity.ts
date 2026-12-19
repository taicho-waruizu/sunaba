import "server-only";
import { and, count, desc, eq, gte, lt, sql } from "drizzle-orm";
import { currentStatus } from "@/features/ai-replies/data/stale-pending";
import {
  addMonths,
  type DateKey,
  type MonthKey,
} from "@/features/calendar/dates";
import { db } from "@/lib/db/client";
import { type AiReplyStatus, aiReplies, posts } from "@/lib/db/schema";

// 日付は日本時間で数える(src/features/calendar/dates.ts と同じ)
const postedDate = sql<DateKey>`to_char(${posts.createdAt} at time zone 'Asia/Tokyo', 'YYYY-MM-DD')`;
const postedTime = sql<string>`to_char(${posts.createdAt} at time zone 'Asia/Tokyo', 'HH24:MI')`;

/** 日本時間の日付の 0 時の時刻 */
const startOfDay = (date: DateKey) =>
  sql`(${date}::timestamp at time zone 'Asia/Tokyo')`;

export type DailyPostCount = { date: DateKey; count: number };

/**
 * 1人のユーザーが投稿した日と、その日の投稿の数を、新しい日から順に返す。
 * 連続日数・合計・カレンダーの色分けをまとめてこれで数える。
 * 投稿は本人にしか見せないので、userId には必ずログイン中のユーザーの ID を渡す
 */
export async function getDailyPostCounts(
  userId: string,
): Promise<DailyPostCount[]> {
  return db
    .select({ date: postedDate, count: count() })
    .from(posts)
    .where(eq(posts.userId, userId))
    .groupBy(postedDate)
    .orderBy(desc(postedDate));
}

export type CalendarPost = {
  id: number;
  content: string;
  date: DateKey;
  // 日本時間の「17:40」
  time: string;
  replyStatus: AiReplyStatus;
};

/**
 * 1人のユーザーの、ある月の投稿を新しい順で返す。
 * 考え中のまま2分たった返信は failed として返す(docs/table-design.md の「考え中のまま止まった返信」)
 */
export async function getMonthPosts(
  userId: string,
  month: MonthKey,
): Promise<CalendarPost[]> {
  return (
    db
      .select({
        id: posts.id,
        content: posts.content,
        date: postedDate,
        time: postedTime,
        replyStatus: currentStatus(aiReplies),
      })
      .from(posts)
      // 返信は投稿と一緒に必ず1つ作るので、1つの投稿が1行になる
      .innerJoin(aiReplies, eq(aiReplies.postId, posts.id))
      .where(
        and(
          eq(posts.userId, userId),
          gte(posts.createdAt, startOfDay(`${month}-01`)),
          lt(posts.createdAt, startOfDay(`${addMonths(month, 1)}-01`)),
        ),
      )
      .orderBy(desc(posts.createdAt), desc(posts.id))
  );
}
