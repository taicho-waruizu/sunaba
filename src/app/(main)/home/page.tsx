import { Suspense } from "react";
import { LoadErrorBoundary } from "@/components/load-error-boundary";
import {
  CurrentUser,
  CurrentUserSkeleton,
} from "@/features/auth/components/current-user";
import { PostForm } from "@/features/posts/components/post-form";
import { Timeline } from "@/features/posts/components/timeline";
import { TimelineSkeleton } from "@/features/posts/components/timeline-skeleton";

// 投稿のあとに after() で返信を作る時間の上限(秒)。このページから呼ぶ Server Action に効く。
// 返信は最大80秒ほどかかり、2分たつと失敗として扱うので、2分にする
export const maxDuration = 120;

// タイムライン(仮)。投稿して返信が出ることの確認用
export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center gap-6 p-6">
      <h1 className="text-2xl font-bold">タイムライン</h1>
      <LoadErrorBoundary message="ログイン中のユーザーを読み込めませんでした。">
        <Suspense fallback={<CurrentUserSkeleton />}>
          <CurrentUser />
        </Suspense>
      </LoadErrorBoundary>
      <PostForm />
      <LoadErrorBoundary message="投稿を読み込めませんでした。">
        <Suspense fallback={<TimelineSkeleton />}>
          <Timeline />
        </Suspense>
      </LoadErrorBoundary>
    </main>
  );
}
