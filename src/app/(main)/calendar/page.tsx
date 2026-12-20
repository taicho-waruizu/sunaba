import { CalendarScreen } from "@/features/calendar/components/calendar-screen";

// ふりかえり(投稿した日のカレンダー)
export default function CalendarPage({ searchParams }: PageProps<"/calendar">) {
  return <CalendarScreen searchParams={searchParams} />;
}
