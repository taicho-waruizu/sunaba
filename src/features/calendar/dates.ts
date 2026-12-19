// カレンダーで使う日付の計算。日付はすべて日本時間で数える。
// サーバーとブラウザの両方で使うので、Date のタイムゾーンに左右されないよう
// 日付は "YYYY-MM-DD"、月は "YYYY-MM" の文字列で持ち、計算は UTC で行う

/** 日本時間の日付("YYYY-MM-DD") */
export type DateKey = string;
/** 日本時間の月("YYYY-MM") */
export type MonthKey = string;

// en-CA は "YYYY-MM-DD" の形で出る
const dateKeyFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Tokyo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export const WEEKDAY_LABELS = [
  "日",
  "月",
  "火",
  "水",
  "木",
  "金",
  "土",
] as const;

/** ある時刻が、日本時間で何日か */
export function toDateKey(date: Date): DateKey {
  return dateKeyFormat.format(date);
}

export function monthOf(date: DateKey): MonthKey {
  return date.slice(0, 7);
}

/** URL の値などが "YYYY-MM" の形なら返す。違えば null */
export function parseMonthKey(value: unknown): MonthKey | null {
  if (typeof value !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) {
    return null;
  }
  return value;
}

function parse(date: string): [number, number, number] {
  const [year, month, day = 1] = date.split("-").map(Number);
  return [year, month, day];
}

function toKey(date: Date): DateKey {
  return date.toISOString().slice(0, 10);
}

export function addDays(date: DateKey, days: number): DateKey {
  const [year, month, day] = parse(date);
  return toKey(new Date(Date.UTC(year, month - 1, day + days)));
}

export function addMonths(month: MonthKey, months: number): MonthKey {
  const [year, monthNumber] = parse(month);
  return monthOf(toKey(new Date(Date.UTC(year, monthNumber - 1 + months, 1))));
}

/** 曜日(0: 日曜 〜 6: 土曜) */
function weekdayOf(date: DateKey): number {
  const [year, month, day] = parse(date);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

/** 月を日曜はじまりの週に分ける。月の前後のあいたマスは null */
export function calendarWeeks(month: MonthKey): (DateKey | null)[][] {
  const first = `${month}-01`;
  const days: (DateKey | null)[] = Array(weekdayOf(first)).fill(null);
  for (let date = first; monthOf(date) === month; date = addDays(date, 1)) {
    days.push(date);
  }
  while (days.length % 7 !== 0) {
    days.push(null);
  }
  const weeks: (DateKey | null)[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }
  return weeks;
}

/** 「2026年12月」 */
export function formatMonth(month: MonthKey): string {
  const [year, monthNumber] = parse(month);
  return `${year}年${monthNumber}月`;
}

/** 「12月11日(金)」 */
export function formatDay(date: DateKey): string {
  const [, month, day] = parse(date);
  return `${month}月${day}日(${WEEKDAY_LABELS[weekdayOf(date)]})`;
}

/** 日付の数字だけ(「11」) */
export function dayOfMonth(date: DateKey): number {
  return parse(date)[2];
}

/**
 * 今続いている、投稿した日の連続日数。
 * 今日まだ書いていなくても、昨日まで続いていれば途切れたとはみなさない
 */
export function currentStreak(
  postedDates: ReadonlySet<DateKey>,
  today: DateKey,
): number {
  let date = postedDates.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (postedDates.has(date)) {
    streak++;
    date = addDays(date, -1);
  }
  return streak;
}
