<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

## プロジェクトのルール

セットアップ手順とコマンドの一覧は `README.md` を参照。ここにはコードを書くときに守るルールをまとめる。

### ツール

- パッケージマネージャーは npm を使う(`package-lock.json` をコミットする)。Node.js は 22 以上。
- フォーマットとリントは Biome だけを使う。ESLint や Prettier は入れない。
  - 変更後は `npm run lint` で確認し、`npm run format` で自動修正する。
  - インデントはスペース 2 つ、文字列はダブルクォート。import の並び替えも Biome に任せる。
- import は相対パスではなく `@/`(`src/` を指す)を使う。

### ディレクトリ構成

- `src/app/`:ルーティングだけを置く。ロジックは書かず、`src/features/` から import する。
  - ルートグループ `(public)` はトップページなどログインせずに見られる画面、`(main)` はログイン後のメイン画面に使う。
  - `/login` などログインするための画面が必要になったら、ルートグループ `(auth)` を追加する。
- `src/features/<機能名>/`:機能ごとのコンポーネント・Server Actions・データ取得処理。
- `src/components/ui/`:shadcn/ui の共通 UI。
- `src/lib/`:DB・AI・RAG などの共通処理。
- `src/types/`:複数の機能で使う型定義。

### スタイル(Tailwind CSS v4 + shadcn/ui)

- Tailwind の設定は CSS ファースト。`tailwind.config.*` は作らず、テーマは `src/app/globals.css` の `@theme` に書く。
- Tailwind は `next.config.ts` の `turbopack.rules` で `@tailwindcss/turbopack` を通して読み込んでいる。PostCSS の設定は追加しない。
- shadcn/ui のスタイルは `base-nova`(Radix ではなく Base UI ベース)。コンポーネントは `npx shadcn@latest add <名前>` で追加する。
- クラス名の結合には `@/lib/utils` の `cn` を使う。

### 環境変数

- 新しい環境変数を足すときは、`.env.example` に説明付きで追加し、`src/lib/env.ts` の zod スキーマにも追加する。
- アプリのコードでは `process.env` を直接読まず、`@/lib/env` の `env` を使う。
- `.env.local` はコミットしない。
- DB の URL は 2 種類あり、用途を混ぜない。
  - `DATABASE_URL`:プーラー経由。アプリ(`src/lib/db/client.ts`)が使う。
  - `DATABASE_URL_UNPOOLED`:直接接続。drizzle-kit(`drizzle.config.ts`)だけが使う。

### データベース(Drizzle + Neon)

- DB にアクセスするときは `@/lib/db/client` の `db` を使う。新しく `Pool` やクライアントを作らない。
- DB や環境変数を扱うモジュールの先頭には `import "server-only";` を書き、クライアントに読み込まれないようにする。
- スキーマ(`src/lib/db/schema/`)
  - テーブルごとではなくドメインごとにファイルを分け(`auth.ts`、`posts.ts` など)、`index.ts` から再エクスポートする。
  - `relations()` は循環参照を避けるため `relations.ts` にまとめる。ドメインのファイルにはテーブル定義だけを書く。
- マイグレーション(`drizzle/`)
  - `npm run db:generate` で生成する。生成されたファイルは手で編集しない。
  - 拡張機能の有効化など、スキーマから生成できない SQL は `npx drizzle-kit generate --custom --name=<名前>` で空のマイグレーションを作ってから書く(例:`0000_enable-pgvector.sql`)。
  - 生成された `drizzle/` のファイル(`meta/` を含む)はスキーマの変更と一緒にコミットする。
  - `npm run db:migrate` は各自の Neon ブランチに対して実行する。共有のブランチには直接実行しない。

### Next.js

- `next.config.ts` で `cacheComponents` と `reactCompiler` を有効にしている。
  - メモ化は React Compiler に任せる。`useMemo` / `useCallback` / `memo` を手で書かない。
  - キャッシュの書き方は Cache Components の方式に従う。書く前に `node_modules/next/dist/docs/` で確認する。
- ページやレイアウトの props の型には、`LayoutProps<"/">` や `PageProps<"/...">` などのグローバル型を使う。

### Git

- ブランチ名は `<種類>/<内容>` の形にする(例:`chore/setup-dev-environment`)。
- コミットメッセージは `<種類>: <日本語の要約>` の形にする。種類は `feat` / `fix` / `chore` / `docs` / `refactor` など。
  - 例:`chore: Drizzleを導入`、`docs: READMEにセットアップ手順を追加`
- 1 つのコミットには 1 つの変更だけを含める。
