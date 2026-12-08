import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// drizzle-kit は Next.js の外で動くため、.env.local を明示的に読み込む
config({ path: ".env.local" });

// マイグレーションは Neon の推奨に従い、プーラーを経由しない直接接続で実行する
if (!process.env.DATABASE_URL_UNPOOLED) {
  throw new Error(
    "DATABASE_URL_UNPOOLED が設定されていません。.env.local を確認してください。",
  );
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/lib/db/schema",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL_UNPOOLED,
  },
});
