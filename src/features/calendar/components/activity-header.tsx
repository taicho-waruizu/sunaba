import { Flame } from "lucide-react";

/** ふりかえりの画面の見出し。続いていれば、右に連続日数を出す */
export function ActivityHeader({ streak }: { streak: number | null }) {
  return (
    <header className="flex items-center justify-between">
      <h1 className="font-heading text-xl font-bold tracking-[0.04em]">
        ふりかえり
      </h1>
      {streak !== null && streak > 0 && (
        <p className="flex items-center gap-1 rounded-full bg-streak-muted px-3 py-1.5 text-sm font-bold text-streak">
          <Flame className="size-4" aria-hidden="true" />
          {streak}日連続
        </p>
      )}
    </header>
  );
}
