import { SessionKeeper } from "@/features/auth/components/session-keeper";
import { AppNav } from "@/features/navigation/components/app-nav";

// ログイン後の画面の共通レイアウト。
// スマホでは下に固定したナビの分だけ、中身の下に余白をあける。
// PC では Twitter のようにナビと中身をまとめて中央に寄せ、中身の左右を縦線で区切る。
// 中身の列は各画面の max-w-xl より左右に 2rem ずつ広くして、縦線と中身の間をあける。
// 列の中の横の区切り線は、縦線とつながるようにこの 2rem(とホームの p-6)の分だけ左右に伸ばしている
export default function MainLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SessionKeeper />
      <div className="flex flex-1 flex-col md:flex-row md:justify-center">
        <AppNav />
        <div className="flex min-w-0 flex-1 flex-col md:max-w-[40rem] md:border-r pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
          {children}
        </div>
      </div>
    </>
  );
}
