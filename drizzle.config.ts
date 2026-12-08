import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// drizzle-kit は Next.js の外で動くため、.env.local を明示的に読み込む
config({ path: ".env.local" });

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL が設定されていません。.env.local を確認してください。",
  );
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/lib/db/schema",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
});
