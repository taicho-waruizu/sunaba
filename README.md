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

前提:Node.js 22 以上

1. リポジトリを clone する

   ```bash
   git clone <リポジトリの URL>
   cd sunaba
   ```

2. Neon で自分用のブランチを作成し、接続文字列を2種類コピーする
   - Connection pooling をオンにした URL(ホスト名に `-pooler` が付く):アプリ用
   - Connection pooling をオフにした URL:マイグレーション用
3. `.env.example` をコピーして `.env.local` を作り、次の値をすべて設定する(足りない値があると、ビルドやログイン、マイグレーションがエラーになります)

   ```bash
   cp .env.example .env.local
   ```

   - DB(手順 2 でコピーした接続文字列)
     - `DATABASE_URL`:プーラー経由の URL(アプリが使う)
     - `DATABASE_URL_UNPOOLED`:直接接続の URL(`db:generate` / `db:migrate` / `db:studio` が使う)
   - Gemini
     - `GOOGLE_GENERATIVE_AI_API_KEY`:[Google AI Studio](https://aistudio.google.com/apikey) で作った API キー
   - Better Auth
     - `BETTER_AUTH_SECRET`:32 文字以上のランダムな文字列。`openssl rand -base64 32` で作る
     - `BETTER_AUTH_URL`:アプリの URL。ローカルは `http://localhost:3000` のままでよい
   - GitHub OAuth(GitHub の [Developer settings](https://github.com/settings/developers) の「OAuth Apps」で、ローカル用の OAuth App を作る)
     - Homepage URL:`http://localhost:3000`
     - Authorization callback URL:`http://localhost:3000/api/auth/callback/github`
     - `GITHUB_CLIENT_ID`:作った OAuth App の Client ID
     - `GITHUB_CLIENT_SECRET`:「Generate a new client secret」で作った値(作った直後にしか表示されない)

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
| `npm run ai:check`    | Gemini で埋め込みと返信を作れるかを確認する          |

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
