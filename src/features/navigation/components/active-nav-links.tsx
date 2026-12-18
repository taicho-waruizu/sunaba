"use client";

import { usePathname } from "next/navigation";
import {
  findActiveHref,
  NavLinks,
} from "@/features/navigation/components/nav-links";

/** 今いる画面の項目を選択中にしたナビのリンク。usePathname を使うので <Suspense> の中に置く */
export function ActiveNavLinks() {
  const pathname = usePathname();
  return <NavLinks activeHref={findActiveHref(pathname)} />;
}
