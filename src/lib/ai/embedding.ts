import "server-only";
import type { GoogleEmbeddingModelOptions } from "@ai-sdk/google";
import { embed } from "ai";
import { EMBEDDING_DIMENSIONS, embeddingModel } from "@/lib/ai/models";

/** 埋め込みを待つ時間の上限(やり直しも含む) */
const EMBEDDING_TIMEOUT_MS = 20_000;

/**
 * テキストを EMBEDDING_DIMENSIONS 次元のベクトルにする。
 * 投稿の保存時と、似た過去投稿を探すときの両方で使う。
 */
export async function embedText(text: string): Promise<number[]> {
  const { embedding } = await embed({
    model: embeddingModel,
    value: text,
    abortSignal: AbortSignal.timeout(EMBEDDING_TIMEOUT_MS),
    providerOptions: {
      google: {
        outputDimensionality: EMBEDDING_DIMENSIONS,
      } satisfies GoogleEmbeddingModelOptions,
    },
  });

  // 次元数がずれたまま保存すると DB でエラーになるため、ここで止める
  if (embedding.length !== EMBEDDING_DIMENSIONS) {
    throw new Error(
      `埋め込みの次元数が ${EMBEDDING_DIMENSIONS} ではありません(${embedding.length})。`,
    );
  }

  return embedding;
}
