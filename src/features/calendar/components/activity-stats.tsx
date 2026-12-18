import { cn } from "@/lib/utils";

type Props = {
  streak: number;
  thisMonth: number;
  total: number;
};

/** 連続日数・今月の投稿数・これまでの投稿数を3つ並べる */
export function ActivityStats({ streak, thisMonth, total }: Props) {
  const stats = [
    { label: "連続", value: streak, unit: "日", highlight: true },
    { label: "今月", value: thisMonth, unit: "回", highlight: false },
    { label: "これまで", value: total, unit: "回", highlight: false },
  ];

  return (
    <dl className="grid grid-cols-3 gap-2">
      {stats.map(({ label, value, unit, highlight }) => (
        <div key={label} className="rounded-xl border bg-card px-3 py-3">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd
            className={cn(
              "mt-1 font-bold",
              highlight ? "text-streak" : "text-foreground",
            )}
          >
            <span className="text-2xl">{value}</span>
            <span className="text-sm">{unit}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
