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
