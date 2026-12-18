"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authClient } from "@/lib/auth-client";

type Props = {
  name: string;
  image: string | null;
};

/** ヘッダーのアイコン。押すとユーザー名とログアウトのメニューが開く */
export function UserMenu({ name, image }: Props) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [hasError, setHasError] = useState(false);

  const handleSignOut = async () => {
    setIsPending(true);
    setHasError(false);

    // 失敗すると Cookie が残り、proxy.ts が /home に戻すので、ここで止めて知らせる。
    // サーバーのエラーは error で返り、ネットワークのエラーは例外になるので両方を見る
    const succeeded = await authClient
      .signOut()
      .then(({ error }) => !error)
      .catch(() => false);
    if (!succeeded) {
      setIsPending(false);
      setHasError(true);
      return;
    }

    // ブラウザに残ったログイン後の画面のキャッシュを捨ててからトップへ
    router.refresh();
    router.replace("/");
  };

  return (
    <DropdownMenu
      onOpenChange={(open) => {
        // 閉じたら前回のエラーは消す
        if (!open) {
          setHasError(false);
        }
      }}
    >
      <DropdownMenuTrigger
        aria-label="アカウントのメニュー"
        className="cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent-foreground/40"
      >
        <Avatar className="size-9 after:hidden">
          {image && <AvatarImage src={image} alt="" />}
          <AvatarFallback className="bg-accent font-bold text-accent-foreground">
            {name.slice(0, 1)}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="truncate">{name}</DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {/* 失敗したときにメッセージを見せるため、押してもメニューを閉じない */}
        <DropdownMenuItem
          closeOnClick={false}
          disabled={isPending}
          onClick={handleSignOut}
        >
          {isPending ? "ログアウト中…" : "ログアウト"}
        </DropdownMenuItem>
        {hasError && (
          <p role="alert" className="px-1.5 py-1 text-xs text-destructive">
            ログアウトできませんでした。もう一度お試しください。
          </p>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
