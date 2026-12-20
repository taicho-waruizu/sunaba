import { createAuthClient } from "better-auth/react";

// ブラウザから Better Auth を呼ぶクライアント。
// 同じオリジンの /api/auth を使うので baseURL は指定しない
export const authClient = createAuthClient();
