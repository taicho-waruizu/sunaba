import { SessionKeeper } from "@/features/auth/components/session-keeper";
import { AppNav } from "@/features/navigation/components/app-nav";

// ログイン後の画面の共通レイアウト。
// スマホでは下に固定したナビの分だけ、中身の下に余白をあける。
// PC では Twitter のようにナビと中身をまとめて中央に寄せ、ナビを中身のすぐ横に置く
export default function MainLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SessionKeeper />
      <div className="flex flex-1 flex-col md:flex-row md:justify-center">
        <AppNav />
        <div className="flex min-w-0 flex-1 flex-col md:max-w-xl pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
          {children}
        </div>
      </div>
    </>
  );
}
