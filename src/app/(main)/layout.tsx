import { SessionKeeper } from "@/features/auth/components/session-keeper";
import { AppNav } from "@/features/navigation/components/app-nav";

// ログイン後の画面の共通レイアウト。
// スマホでは下に固定したナビの分だけ、中身の下に余白をあける。
// PC では Twitter のようにナビと中身をまとめて中央に寄せ、ナビと中身の間に少しすき間をあける。
// 中身の右にはナビと同じ縦線を引く。
// 横の区切り線はナビの縦線とつながるように、このすき間(とホームの p-6)の分だけ左に伸ばしている
export default function MainLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SessionKeeper />
      <div className="flex flex-1 flex-col md:flex-row md:justify-center md:gap-8">
        <AppNav />
        <div className="flex min-w-0 flex-1 flex-col md:max-w-xl md:border-r pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
          {children}
        </div>
      </div>
    </>
  );
}
