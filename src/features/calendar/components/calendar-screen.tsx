import { io } from "next/cache";
import { Suspense } from "react";
import { LoadErrorBoundary } from "@/components/load-error-boundary";
import { PendingReplyRefresher } from "@/features/ai-replies/components/pending-reply-refresher";
import { ActivityHeader } from "@/features/calendar/components/activity-header";
import { ActivityStats } from "@/features/calendar/components/activity-stats";
import { CalendarSkeleton } from "@/features/calendar/components/calendar-skeleton";
import { MonthActivity } from "@/features/calendar/components/month-activity";
import {
  getDailyPostCounts,
  getMonthPosts,
} from "@/features/calendar/data/get-activity";
import {
  addMonths,
  currentStreak,
  type MonthKey,
  monthOf,
  parseMonthKey,
  toDateKey,
} from "@/features/calendar/dates";
import { getCurrentUser } from "@/lib/session";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** ふりかえりの画面。表示する月は ?month=YYYY-MM で選ぶ(なければ今月) */
export function CalendarScreen({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 px-4 py-4">
      <LoadErrorBoundary message="ふりかえりを読み込めませんでした。">
        <Suspense fallback={<CalendarSkeleton />}>
          <CalendarContent searchParams={searchParams} />
        </Suspense>
      </LoadErrorBoundary>
    </main>
  );
}

const monthHref = (month: MonthKey, currentMonth: MonthKey) =>
  month === currentMonth ? "/calendar" : `/calendar?month=${month}`;

// セッションと今日の日付を読むので <Suspense> の中に置く
async function CalendarContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { month: monthParam } = await searchParams;
  const user = await getCurrentUser();

  // 今日の日付はリクエストのたびに読む
  await io();
  const today = toDateKey(new Date());
  const currentMonth = monthOf(today);
  // 先の月は投稿がないので、今月までしか開かない
  const requestedMonth = parseMonthKey(monthParam);
  const month =
    requestedMonth !== null && requestedMonth <= currentMonth
      ? requestedMonth
      : currentMonth;

  const [dailyCounts, monthPosts] = await Promise.all([
    getDailyPostCounts(user.id),
    getMonthPosts(user.id, month),
  ]);

  const streak = currentStreak(
    new Set(dailyCounts.map(({ date }) => date)),
    today,
  );
  let total = 0;
  let thisMonth = 0;
  for (const { date, count } of dailyCounts) {
    total += count;
    if (monthOf(date) === currentMonth) {
      thisMonth += count;
    }
  }

  return (
    <>
      {monthPosts.some(({ replyStatus }) => replyStatus === "pending") && (
        <PendingReplyRefresher />
      )}
      <ActivityHeader streak={streak} />
      <ActivityStats streak={streak} thisMonth={thisMonth} total={total} />
      <MonthActivity
        key={month}
        month={month}
        today={today}
        posts={monthPosts}
        prevHref={monthHref(addMonths(month, -1), currentMonth)}
        nextHref={
          month < currentMonth
            ? monthHref(addMonths(month, 1), currentMonth)
            : null
        }
      />
    </>
  );
}
