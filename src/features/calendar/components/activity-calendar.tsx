import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  calendarWeeks,
  type DateKey,
  dayOfMonth,
  formatDay,
  formatMonth,
  type MonthKey,
  WEEKDAY_LABELS,
} from "@/features/calendar/dates";
import { cn } from "@/lib/utils";

type Props = {
  month: MonthKey;
  today: DateKey;
  selectedDate: DateKey | null;
  /** 日付ごとの投稿の数。投稿のない日は入れない */
  counts: Readonly<Record<DateKey, number>>;
  /** 前の月・次の月へのリンク。null ならボタンを押せなくする */
  prevHref: string | null;
  nextHref: string | null;
  onSelect: (date: DateKey) => void;
};

/** 月のカレンダー。投稿した日は数に応じて色を付け、日を押すとその日を選ぶ */
export function ActivityCalendar({
  month,
  today,
  selectedDate,
  counts,
  prevHref,
  nextHref,
  onSelect,
}: Props) {
  return (
    <section
      aria-label="投稿したカレンダー"
      className="rounded-2xl border bg-card px-3 pt-4 pb-3"
    >
      <div className="flex items-center justify-between px-2">
        <MonthLink href={prevHref} label="前の月">
          <ChevronLeft className="size-5" />
        </MonthLink>
        <h2 className="font-bold">{formatMonth(month)}</h2>
        <MonthLink href={nextHref} label="次の月">
          <ChevronRight className="size-5" />
        </MonthLink>
      </div>

      <table className="mt-3 w-full table-fixed border-separate border-spacing-1">
        <thead>
          <tr>
            {WEEKDAY_LABELS.map((label) => (
              <th
                key={label}
                scope="col"
                className="pb-1 text-xs font-normal text-muted-foreground"
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {calendarWeeks(month).map((week) => (
            <tr key={week.find((date) => date !== null)}>
              {week.map((date, index) => (
                <td
                  // 月の前後のあいたマスは日付がないので、曜日の位置で区別する
                  key={date ?? `empty-${WEEKDAY_LABELS[index]}`}
                  className="p-0"
                >
                  {date && (
                    <DayButton
                      date={date}
                      count={counts[date] ?? 0}
                      isToday={date === today}
                      isFuture={date > today}
                      isSelected={date === selectedDate}
                      onSelect={onSelect}
                    />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <Legend />
    </section>
  );
}

function MonthLink({
  href,
  label,
  children,
}: {
  href: string | null;
  label: string;
  children: ReactNode;
}) {
  const className =
    "flex size-9 items-center justify-center rounded-full transition-colors";
  if (!href) {
    return (
      <span
        aria-hidden="true"
        className={cn(className, "text-muted-foreground/40")}
      >
        {children}
      </span>
    );
  }
  return (
    <Link
      href={href}
      aria-label={label}
      scroll={false}
      className={cn(className, "hover:bg-accent")}
    >
      {children}
    </Link>
  );
}

function DayButton({
  date,
  count,
  isToday,
  isFuture,
  isSelected,
  onSelect,
}: {
  date: DateKey;
  count: number;
  isToday: boolean;
  isFuture: boolean;
  isSelected: boolean;
  onSelect: (date: DateKey) => void;
}) {
  const description = [
    formatDay(date),
    isToday && "今日",
    count > 0 ? `${count}回投稿` : "投稿なし",
  ]
    .filter(Boolean)
    .join("、");

  return (
    <button
      type="button"
      disabled={isFuture}
      aria-pressed={isSelected}
      aria-label={description}
      onClick={() => onSelect(date)}
      className={cn(
        "flex aspect-square w-full items-center justify-center rounded-lg text-sm transition-colors",
        "disabled:cursor-default",
        count === 0 && "text-foreground/80 enabled:hover:bg-accent/60",
        count === 1 && "bg-activity-low font-bold text-accent-foreground",
        count >= 2 && "bg-activity-high font-bold text-white",
        isSelected &&
          !isToday &&
          "ring-2 ring-foreground/40 ring-offset-2 ring-offset-card",
        isToday && "ring-2 ring-streak ring-offset-2 ring-offset-card",
      )}
    >
      {dayOfMonth(date)}
    </button>
  );
}

function Legend() {
  return (
    <ul className="mt-2 flex items-center justify-end gap-3 px-1 text-xs text-muted-foreground">
      <li className="flex items-center gap-1">
        <span className="size-3 rounded-sm bg-activity-low" />
        1回
      </li>
      <li className="flex items-center gap-1">
        <span className="size-3 rounded-sm bg-activity-high" />
        2回以上
      </li>
      <li className="flex items-center gap-1">
        <span className="size-3 rounded-sm border-2 border-streak" />
        今日
      </li>
    </ul>
  );
}
