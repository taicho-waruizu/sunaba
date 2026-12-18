import { SignOutButton } from "@/features/auth/components/sign-out-button";
import { getCurrentUser } from "@/lib/session";

// ログイン中のユーザーを表示する。セッションを読むので <Suspense> の中に置く
export async function CurrentUser() {
  const user = await getCurrentUser();

  return (
    <div className="flex items-center gap-4">
      <p>{user.name} さんとしてログイン中</p>
      <SignOutButton />
    </div>
  );
}

/** CurrentUser を読み込んでいる間に出す仮の表示 */
export function CurrentUserSkeleton() {
  return (
    <div role="status" className="flex h-8 items-center gap-4">
      <span className="sr-only">ログイン中のユーザーを読み込んでいます</span>
      <span
        aria-hidden="true"
        className="block h-4 w-48 rounded-full bg-muted-foreground/10 motion-safe:animate-pulse"
      />
      <span
        aria-hidden="true"
        className="block h-7 w-20 rounded-md bg-muted-foreground/10 motion-safe:animate-pulse"
      />
    </div>
  );
}
