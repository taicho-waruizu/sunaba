import Link from "next/link";
import { Suspense } from "react";
import { LoadErrorBoundary } from "@/components/load-error-boundary";
import {
  Conversation,
  ConversationSkeleton,
} from "@/features/conversations/components/conversation";
import { MessageDraftProvider } from "@/features/conversations/components/message-draft";

// 発言のあとに after() で返事を作る時間の上限(秒)。このページから呼ぶ Server Action に効く。
// 理由は home/page.tsx と同じ
export const maxDuration = 120;

// 1つの投稿と、それに続く会話(仮)
export default function PostPage({ params }: PageProps<"/posts/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 p-6">
      <Link href="/home" className="self-start text-sm underline">
        タイムラインに戻る
      </Link>
      <MessageDraftProvider>
        <LoadErrorBoundary message="会話を読み込めませんでした。">
          <Suspense fallback={<ConversationSkeleton />}>
            {params.then(({ id }) => (
              <Conversation id={id} />
            ))}
          </Suspense>
        </LoadErrorBoundary>
      </MessageDraftProvider>
    </main>
  );
}
