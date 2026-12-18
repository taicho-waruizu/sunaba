import Link from "next/link";
import { ArrowLeftIcon } from "@/components/icons";

/** スレッドの画面の上に出すヘッダー。左にタイムラインへ戻るボタン、真ん中に画面の名前 */
export function ThreadHeader() {
  return (
    <header className="sticky top-0 z-10 w-full md:-ml-8 md:w-[calc(100%+2rem)] md:pl-8 border-b border-muted-foreground/15 bg-background/95 backdrop-blur">
      <div className="mx-auto grid h-14 w-full max-w-xl grid-cols-[2.5rem_1fr_2.5rem] items-center px-2">
        <Link
          href="/home"
          aria-label="タイムラインに戻る"
          className="flex size-10 items-center justify-center rounded-full transition-colors hover:bg-muted-foreground/10"
        >
          <ArrowLeftIcon className="size-6" />
        </Link>
        <h1 className="text-center text-base font-bold">スレッド</h1>
      </div>
    </header>
  );
}
