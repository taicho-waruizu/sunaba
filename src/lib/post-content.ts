// 投稿と会話の発言の、本文のルール。docs/table-design.md の「本文のルール」を参照。
// 文字数の表示など、ブラウザでも使えるように、DB や環境変数を扱うものは import しない。

/** 本文の最大文字数。DB の check 制約(db/schema/posts.ts)でも使う */
export const POST_MAX_LENGTH = 280;

/**
 * 本文を数える前にそろえる。
 * - フォームから送ると改行が \r\n(2字)になるので、\n にする
 * - NUL 文字は PostgreSQL に保存できないので取り除く
 */
export function normalizeContent(content: string): string {
  return content.replace(/\r\n?/g, "\n").replaceAll("\u0000", "");
}

/** 文字数を DB の char_length と同じ数え方で数える */
export function countContent(content: string): number {
  return [...normalizeContent(content)].length;
}

/** 空白や見えない文字(ゼロ幅スペースなど)だけなら true。送信ボタンを押せるかどうかにも使う */
export function isBlank(content: string): boolean {
  return (
    content.replace(
      /[\s\p{Cc}\p{Default_Ignorable_Code_Point}\u2800]/gu,
      "",
    ) === ""
  );
}

export type ParsedContent =
  | { ok: true; content: string }
  | { ok: false; message: string };

/** 送られてきた本文を確かめ、保存できる形にして返す */
export function parseContent(input: unknown): ParsedContent {
  // FormData の値はファイルのこともあるので、文字列かどうかから確かめる
  const content = typeof input === "string" ? normalizeContent(input) : "";

  if (isBlank(content)) {
    return { ok: false, message: "本文を入力してください。" };
  }
  if (countContent(content) > POST_MAX_LENGTH) {
    return {
      ok: false,
      message: `本文は${POST_MAX_LENGTH}字以内で入力してください。`,
    };
  }
  return { ok: true, content };
}
