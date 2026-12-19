"use client";

import { useState } from "react";
import { ActivityCalendar } from "@/features/calendar/components/activity-calendar";
import { DayPosts } from "@/features/calendar/components/day-posts";
import type { CalendarPost } from "@/features/calendar/data/get-activity";
import {
  type DateKey,
  type MonthKey,
  monthOf,
} from "@/features/calendar/dates";

type Props = {
  month: MonthKey;
  today: DateKey;
  /** その月の投稿(新しい順) */
  posts: readonly CalendarPost[];
  prevHref: string | null;
  nextHref: string | null;
};

/**
 * 1か月分のカレンダーと、選んだ日の投稿。
 * 月の投稿はまとめて読んであるので、日を選ぶときはサーバーに問い合わせず、すぐに切り替える。
 * 月が変わったら選んだ日を戻したいので、呼び出し側で key に月を渡す
 */
export function MonthActivity({
  month,
  today,
  posts,
  prevHref,
  nextHref,
}: Props) {
  // 今月を開いたときは今日を選んでおく。ほかの月は何も選ばない
  const [selectedDate, setSelectedDate] = useState<DateKey | null>(
    monthOf(today) === month ? today : null,
  );

  const counts: Record<DateKey, number> = {};
  for (const { date } of posts) {
    counts[date] = (counts[date] ?? 0) + 1;
  }

  return (
    <>
      <ActivityCalendar
        month={month}
        today={today}
        selectedDate={selectedDate}
        counts={counts}
        prevHref={prevHref}
        nextHref={nextHref}
        onSelect={setSelectedDate}
      />
      <DayPosts
        date={selectedDate}
        posts={posts.filter(({ date }) => date === selectedDate)}
      />
    </>
  );
}
