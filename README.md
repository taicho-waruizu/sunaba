# すなば

「すなば」は、過去の投稿をもとに AI が返信してくれるエンジニア向け SNS です。

## 技術スタック

- [Next.js](https://nextjs.org/)(App Router / TypeScript)
- [Tailwind CSS](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/)
- [Biome](https://biomejs.dev/)(フォーマッター / リンター)
- [Drizzle ORM](https://orm.drizzle.team/) + `pg`(node-postgres)
- [Neon](https://neon.com/)(Postgres)+ pgvector
- [zod](https://zod.dev/)(環境変数の検証)
- パッケージマネージャー:npm

## セットアップ手順

前提:Node.js 20.9 以上

1. リポジトリを clone する

   ```bash
   git clone <リポジトリの URL>
   cd sunaba
   ```

2. Neon で自分用のブランチを作成し、接続文字列を2種類コピーする
   - Connection pooling をオンにした URL(ホスト名に `-pooler` が付く):アプリ用
   - Connection pooling をオフにした URL:マイグレーション用
3. `.env.example` をコピーして `.env.local` を作り、コピーした接続文字列を設定する
   - `DATABASE_URL`:プーラー経由の URL(アプリが使う)
   - `DATABASE_URL_UNPOOLED`:直接接続の URL(`db:generate` / `db:migrate` / `db:studio` が使う)

   ```bash
   cp .env.example .env.local
   ```

4. 依存パッケージをインストールする

   ```bash
   npm install
   ```

5. マイグレーションを実行する(pgvector の有効化もここで行われます)

   ```bash
   npm run db:migrate
   ```

6. 開発サーバーを起動し、http://localhost:3000 を開く

   ```bash
   npm run dev
   ```

## よく使うコマンド

| コマンド              | 内容                                                 |
| --------------------- | ---------------------------------------------------- |
| `npm run dev`         | 開発サーバーを起動する                               |
| `npm run lint`        | Biome でフォーマットとリントをチェックする           |
| `npm run format`      | Biome で自動修正・整形する                           |
| `npm run db:generate` | スキーマの変更からマイグレーションファイルを生成する |
| `npm run db:migrate`  | マイグレーションを DB に適用する                     |
| `npm run db:studio`   | Drizzle Studio を起動して DB の中身を確認する        |

## ディレクトリ構成

```
src/
├─ app/                # ルーティングだけを置く(ロジックは書かない)
├─ features/           # 機能ごとのコンポーネント・Server Actions・取得処理
├─ components/ui/      # 共通 UI(shadcn/ui)
├─ lib/                # DB・AI・RAG などの共通処理
│  └─ db/schema/       # ドメインごとのテーブル定義
└─ types/              # 共通の型定義
drizzle/               # マイグレーション(自動生成。手で編集しない)
```

- `src/app/`:ルーティングだけを置く(ロジックは書かない)
- `src/features/`:機能ごとのコンポーネント・Server Actions・取得処理
- `src/components/ui/`:共通 UI(shadcn/ui)
- `src/lib/db/schema/`:ドメインごとのテーブル定義
- `src/lib/`:DB・AI・RAG などの共通処理
- `drizzle/`:マイグレーション(自動生成。手で編集しない)

## スキーマ変更の手順

1. `src/lib/db/schema/` を編集する
   - スキーマはドメインごとにファイルを分け(`auth.ts`、`posts.ts` など)、`index.ts` から再エクスポートする
   - テーブル間のリレーションは `relations.ts` に集約する
2. `npm run db:generate` でマイグレーションファイルを生成する
3. `npm run db:migrate` で自分の Neon ブランチに適用する
4. 生成された `drizzle/` 内のファイルもコミットする
