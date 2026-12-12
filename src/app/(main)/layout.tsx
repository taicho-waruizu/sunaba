import { SessionKeeper } from "@/features/auth/components/session-keeper";

// ログイン後の画面の共通レイアウト。見た目は後で整える
export default function MainLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SessionKeeper />
      {children}
    </>
  );
}
