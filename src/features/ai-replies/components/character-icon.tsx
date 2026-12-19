import type { ComponentProps } from "react";
import {
  BucketIcon,
  MessageIcon,
  RakeIcon,
  ShovelIcon,
} from "@/components/icons";
import type { AiCharacter } from "@/lib/db/schema";

const ICONS = {
  praise: BucketIcon,
  dig: ShovelIcon,
  tsukkomi: RakeIcon,
} satisfies Record<AiCharacter, typeof ShovelIcon>;

/**
 * キャラの名前の横に出すアイコン。名前(ばけつ・すこっぷ・くまで)と同じ道具の絵にする。
 * DB に残っている、今はいないキャラのときは、吹き出しのアイコンにする
 */
export function CharacterIcon({
  character,
  ...props
}: { character: AiCharacter } & ComponentProps<"svg">) {
  const Icon = ICONS[character] ?? MessageIcon;
  return <Icon {...props} />;
}
