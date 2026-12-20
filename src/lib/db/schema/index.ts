// スキーマの入り口。drizzle.config.ts と db/client.ts はこのファイルを読み込む。
//
// 方針:
// - スキーマはテーブルごとではなく、ドメインごとにファイルを分ける
//   (例: auth.ts、posts.ts、embeddings.ts)
// - 新しいドメインのファイルを作ったら、ここで再エクスポートする
//   例: export * from "./posts";
// - テーブル間のリレーションは relations.ts に集約する

export * from "./ai-replies";
export * from "./auth";
export * from "./posts";
export * from "./relations";
