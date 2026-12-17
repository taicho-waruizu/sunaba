import "server-only";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { env } from "@/lib/env";

// process.env を直接読まず、検証済みの env からキーを渡す
const google = createGoogleGenerativeAI({
  apiKey: env.GOOGLE_GENERATIVE_AI_API_KEY,
});

/** AI の返信を書くモデル */
export const replyModel = google("gemini-3.5-flash-lite");

/** 投稿をベクトルにするモデル */
export const embeddingModel = google.embedding("gemini-embedding-2");

/**
 * 埋め込みの次元数。
 * DB の posts.embedding(vector(1536))と必ずそろえる。
 * gemini-embedding-2 の既定は 3072 次元なので、指定しないと DB の列と合わなくなる。
 */
export const EMBEDDING_DIMENSIONS = 1536;
