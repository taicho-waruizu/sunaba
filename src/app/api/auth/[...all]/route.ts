import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

// Better Auth のエンドポイント(/api/auth/*)。GitHub のコールバックもここで受ける
export const { GET, POST } = toNextJsHandler(auth);
