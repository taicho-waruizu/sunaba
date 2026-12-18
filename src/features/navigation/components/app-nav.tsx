import { Suspense } from "react";
import { ActiveNavLinks } from "@/features/navigation/components/active-nav-links";
import { NavLinks } from "@/features/navigation/components/nav-links";

/**
 * ログイン後の画面のナビ。スマホでは画面の下に固定し、PC(md 以上)では左に縦に並べる。
 * /posts/[id] のような動的な画面では今のパスを先に作れないので、
 * 選択中の表示だけを <Suspense> で後から出す
 */
export function AppNav() {
  return (
    <nav
      aria-label="メインメニュー"
      className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:sticky md:inset-x-auto md:top-0 md:h-dvh md:w-20 md:shrink-0 md:border-t-0 md:border-r md:pb-0"
    >
      <Suspense fallback={<NavLinks />}>
        <ActiveNavLinks />
      </Suspense>
    </nav>
  );
}
