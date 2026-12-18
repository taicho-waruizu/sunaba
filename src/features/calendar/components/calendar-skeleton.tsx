import { ActivityHeader } from "@/features/calendar/components/activity-header";

/** ふりかえりの画面を読み込んでいる間の表示 */
export function CalendarSkeleton() {
  return (
    <div aria-busy="true" className="contents">
      <p className="sr-only">読み込み中</p>
      <ActivityHeader streak={null} />
      <div className="grid grid-cols-3 gap-2">
        {["streak", "month", "total"].map((key) => (
          <div
            key={key}
            className="h-[4.75rem] animate-pulse rounded-xl bg-muted"
          />
        ))}
      </div>
      <div className="aspect-[7/7.5] animate-pulse rounded-2xl bg-muted" />
    </div>
  );
}
