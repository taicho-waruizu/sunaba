import { Suspense } from "react";
import { CurrentUser } from "@/features/auth/components/current-user";

// タイムライン(仮)。今はログインできたことの確認だけ
export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6">
      <h1 className="text-2xl font-bold">タイムライン</h1>
      <Suspense fallback={<p>読み込み中…</p>}>
        <CurrentUser />
      </Suspense>
    </main>
  );
}
