// 投稿のタグ。DB に列は持たず、本文の先頭に「#学んだ 」のように書く。
// フォーム(クライアント)とタイムライン(サーバー)の両方で使うので、コンポーネントとは分けて置く

import { isBlank } from "@/lib/post-content";

export const POST_TAGS = ["学んだ", "詰まった", "作った"] as const;
export type PostTag = (typeof POST_TAGS)[number];

const TAG_PATTERN = new RegExp(
  `^#(${POST_TAGS.join("|")})(?:[ \\u3000\\n]+|$)`,
);

/** 本文の先頭にタグがあれば、タグと残りの本文に分ける */
export function splitTag(content: string): {
  tag: PostTag | null;
  body: string;
} {
  const match = TAG_PATTERN.exec(content);
  if (!match) {
    return { tag: null, body: content };
  }
  return { tag: match[1] as PostTag, body: content.slice(match[0].length) };
}

/** タグを除いた本文が空なら true。タグだけの投稿は送れないようにする */
export function isBodyBlank(content: string): boolean {
  return isBlank(splitTag(content).body);
}

/** 本文の先頭のタグを付け替える。同じタグをもう一度選んだら外す */
export function toggleTag(content: string, tag: PostTag): string {
  const current = splitTag(content);
  if (current.tag === tag) {
    return current.body;
  }
  return `#${tag} ${current.body}`;
}
