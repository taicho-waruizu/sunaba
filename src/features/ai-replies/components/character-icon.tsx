import type { ComponentProps } from "react";
import { BucketIcon, RakeIcon, ShovelIcon } from "@/components/icons";
import type { AiCharacter } from "@/lib/db/schema";

const ICONS = {
  praise: BucketIcon,
  dig: ShovelIcon,
  tsukkomi: RakeIcon,
} satisfies Record<AiCharacter, typeof ShovelIcon>;

/** キャラの名前の横に出すアイコン。名前(ばけつ・すこっぷ・くまで)と同じ道具の絵にする */
export function CharacterIcon({
  character,
  ...props
}: { character: AiCharacter } & ComponentProps<"svg">) {
  const Icon = ICONS[character];
  return <Icon {...props} />;
}
