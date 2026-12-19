import { CalendarDays, House, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  Icon: LucideIcon;
  // このパスで始まる画面にいるとき、選択中として表示する
  matches: readonly string[];
};

const NAV_ITEMS: readonly NavItem[] = [
  {
    href: "/home",
    label: "ホーム",
    Icon: House,
    // 投稿の画面はタイムラインから開くので、ホームの続きとして扱う
    matches: ["/home", "/posts"],
  },
  {
    href: "/calendar",
    label: "ふりかえり",
    Icon: CalendarDays,
    matches: ["/calendar"],
  },
];

/** 今いるパスに対応するナビの項目。どれにも当たらなければ null */
export function findActiveHref(pathname: string): string | null {
  const item = NAV_ITEMS.find(({ matches }) =>
    matches.some((match) => pathname.startsWith(match)),
  );
  return item?.href ?? null;
}

/**
 * ナビのリンクの一覧。スマホでは下に横並び、PC では左に縦並びにする。
 * activeHref を渡さなければ、どれも選択していない見た目で出す(読み込み中の表示用)
 */
export function NavLinks({
  activeHref = null,
}: {
  activeHref?: string | null;
}) {
  return (
    <ul className="flex h-16 md:h-auto md:flex-col md:items-center md:gap-2 md:pt-6">
      {NAV_ITEMS.map(({ href, label, Icon }) => {
        const isActive = href === activeHref;
        return (
          <li key={href} className="flex-1 md:flex-none">
            <Link
              href={href}
              title={label}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex h-full flex-col items-center justify-center gap-1 text-[0.6875rem] text-muted-foreground transition-colors",
                "md:size-14 md:rounded-xl md:hover:bg-accent/60",
                isActive && "font-bold text-accent-foreground md:bg-accent",
              )}
            >
              <Icon className="size-6" strokeWidth={isActive ? 2.25 : 1.75} />
              <span className="md:sr-only">{label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
