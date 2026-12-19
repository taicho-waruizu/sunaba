import Image from "next/image";
import { Suspense } from "react";
import { LoadErrorBoundary } from "@/components/load-error-boundary";
import {
  CurrentUser,
  CurrentUserSkeleton,
} from "@/features/auth/components/current-user";

/** ログイン後の画面の上に出すヘッダー。左にロゴ、右にログイン中のユーザーのアイコン */
export function AppHeader() {
  return (
    <header className="sticky top-0 z-10 w-full border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-xl items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Image
            src="/sunaba-icon.svg"
            alt=""
            width={28}
            height={28}
            className="size-7"
          />
          <span className="font-heading text-xl font-bold">すなば</span>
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
