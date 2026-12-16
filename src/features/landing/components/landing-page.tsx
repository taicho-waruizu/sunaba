import Link from "next/link";
import { Suspense } from "react";
import { AuthMessage } from "@/features/auth/components/auth-message";
import { SignInButton } from "@/features/auth/components/sign-in-button";
import {
  CalendarIcon,
  MessageIcon,
  PencilIcon,
  ShovelIcon,
} from "@/features/landing/components/icons";

const features = [
  {
    Icon: PencilIcon,
    title: "1行からでいい",
    description: "ひとこと書けば投稿できます",
  },
  {
    Icon: MessageIcon,
    title: "すなAIが返事をくれる",
    description: "過去の投稿を読んだうえでコメントが届きます",
  },
  {
    Icon: CalendarIcon,
    title: "続けた日が見える",
    description: "カレンダーで積み重ねをふりかえれます",
  },
];

// PC でもスマホと同じ 1 カラムのまま、中央に細く表示する
export function LandingPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-6 pt-16 pb-8">
      <div className="flex items-center gap-3">
        <div className="flex size-13 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
          <ShovelIcon className="size-7" />
        </div>
        <h1 className="font-heading text-[2rem] leading-none font-bold tracking-[0.04em]">
          すなば
        </h1>
      </div>

      <p className="mt-8 font-heading text-[min(6.4vw,1.75rem)] leading-[1.43] font-bold">
        AIが返信してくれる
        <br />
        エンジニアのための一人SNS
      </p>
      <p className="mt-3 text-[0.9375rem] leading-[1.8] text-muted-foreground">
        書いたことはすなAIが覚えていて、過去のあなたの投稿とつなげて返事をくれます。いいねもフォロワーもない、エンジニアのためのひとり砂場です。
      </p>

      <ul className="mt-8 flex flex-col gap-4">
        {features.map(({ Icon, title, description }) => (
          <li key={title} className="flex items-start gap-3.5">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <Icon className="size-5.5" />
            </div>
            <div>
              <h2 className="text-[0.9375rem] leading-6 font-bold">{title}</h2>
              <p className="text-[0.8125rem] leading-5.5 text-muted-foreground">
                {description}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-auto flex flex-col gap-4 pt-10">
        <Suspense>
          <AuthMessage />
        </Suspense>
        <SignInButton />
        <p className="text-center text-xs leading-5 text-muted-foreground">
          つづけると
          <Link href="/terms" className="text-accent-foreground underline">
            利用規約
          </Link>
          と
          <Link href="/privacy" className="text-accent-foreground underline">
            プライバシーポリシー
          </Link>
          に同意したことになります
        </p>
      </div>
    </main>
  );
}
