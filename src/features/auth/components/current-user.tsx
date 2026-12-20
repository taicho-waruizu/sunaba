import { UserMenu } from "@/features/auth/components/user-menu";
import { getCurrentUser } from "@/lib/session";

// ログイン中のユーザーのアイコンを表示する。セッションを読むので <Suspense> の中に置く
export async function CurrentUser() {
  const user = await getCurrentUser();

  return <UserMenu name={user.name} image={user.image} />;
}

/** CurrentUser を読み込んでいる間に出す仮の表示 */
export function CurrentUserSkeleton() {
  return (
    <div role="status" className="size-9">
      <span className="sr-only">ログイン中のユーザーを読み込んでいます</span>
      <span
        aria-hidden="true"
        className="block size-9 rounded-full bg-muted-foreground/10 motion-safe:animate-pulse"
      />
    </div>
  );
}
