import "server-only";
import { APICallError, RetryError } from "ai";

/**
 * エラーの種類とコードだけをログに出す。
 * エラーのメッセージには投稿の本文や埋め込みが含まれることがあるので、そのままは出さない。
 */
export function logError(message: string, error: unknown): void {
  const source = RetryError.isInstance(error) ? error.lastError : error;
  if (APICallError.isInstance(source)) {
    console.error(message, source.name, source.statusCode);
    return;
  }

  // Drizzle は DB のエラーを cause に入れる
  const cause = source instanceof Error ? (source.cause ?? source) : source;
  if (!(cause instanceof Error)) {
    console.error(message, "不明なエラー");
    return;
  }
  // DB のエラー(23514 など)や接続のエラー(ECONNREFUSED など)は、code で原因がわかる
  if ("code" in cause && typeof cause.code === "string") {
    console.error(message, cause.name, cause.code);
    return;
  }
  console.error(message, cause.name);
}
