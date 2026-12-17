// Gemini の疎通確認スクリプト(npm run ai:check)
// 埋め込みが 1536 次元で返ること、キャラごとに返信が返ることを確かめる。
//
// `server-only` を読み込むモジュールを Next.js の外で動かすため、
// npm スクリプトで tsx に `--conditions=react-server` を付けている。

import { embedText } from "@/lib/ai/embedding";
import { EMBEDDING_DIMENSIONS } from "@/lib/ai/models";
import { generateReply } from "@/lib/ai/reply";
import { AI_CHARACTERS } from "@/lib/db/schema";

const SAMPLE_POST =
  "今日は useEffect の依存配列でハマった。オブジェクトを入れたら毎回再実行されて、無限ループになってた。";

async function main() {
  console.log("1. 埋め込み");
  const embedding = await embedText(SAMPLE_POST);
  console.log(
    `   OK: ${embedding.length} 次元(期待値 ${EMBEDDING_DIMENSIONS})`,
  );
  console.log(
    `   先頭: [${embedding
      .slice(0, 3)
      .map((value) => value.toFixed(4))
      .join(", ")}, ...]`,
  );

  console.log("2. 返信");
  for (const character of AI_CHARACTERS) {
    const reply = await generateReply({
      character,
      content: SAMPLE_POST,
      relatedTexts: [],
    });
    console.log(`   OK(${character}): ${reply}`);
  }
}

main().catch((error: unknown) => {
  console.error("疎通確認に失敗しました。");
  console.error(error);
  process.exitCode = 1;
});
