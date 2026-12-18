import { Suspense } from "react";
import { LoadErrorBoundary } from "@/components/load-error-boundary";
import { AppHeader } from "@/features/home/components/app-header";
import { PostForm } from "@/features/posts/components/post-form";
import { Timeline } from "@/features/posts/components/timeline";
import { TimelineSkeleton } from "@/features/posts/components/timeline-skeleton";

// 投稿のあとに after() で返信を作る時間の上限(秒)。このページから呼ぶ Server Action に効く。
// 返信は最大80秒ほどかかり、2分たつと失敗として扱うので、2分にする
export const maxDuration = 120;

export default function HomePage() {
  return (
    <>
      <AppHeader />
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center gap-6 p-6">
        <PostForm />
        <LoadErrorBoundary message="投稿を読み込めませんでした。">
          <Suspense fallback={<TimelineSkeleton />}>
            <Timeline />
          </Suspense>
        </LoadErrorBoundary>
      </main>
    </>
  );
}
