import { Suspense } from "react";
import { ShovelIcon } from "@/components/icons";
import { LoadErrorBoundary } from "@/components/load-error-boundary";
import {
  CurrentUser,
  CurrentUserSkeleton,
} from "@/features/auth/components/current-user";

/** ログイン後の画面の上に出すヘッダー。左にロゴ、右にログイン中のユーザーのアイコン */
export function AppHeader() {
  return (
    <header className="sticky top-0 z-10 w-full md:-ml-8 md:w-[calc(100%+2rem)] md:pl-8 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-xl items-center justify-between px-4">
        <div className="flex items-center gap-2 text-accent-foreground">
          <ShovelIcon className="size-6" />
          <span className="font-heading text-xl font-bold text-foreground">
            すなば
          </span>
        </div>
        <LoadErrorBoundary message="ユーザーを読み込めませんでした。">
          <Suspense fallback={<CurrentUserSkeleton />}>
            <CurrentUser />
          </Suspense>
        </LoadErrorBoundary>
      </div>
    </header>
  );
}
