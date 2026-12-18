import { Suspense } from "react";
import { LoadErrorBoundary } from "@/components/load-error-boundary";
import {
  Conversation,
  ConversationSkeleton,
} from "@/features/conversations/components/conversation";
import { MessageDraftProvider } from "@/features/conversations/components/message-draft";
import { ThreadHeader } from "@/features/conversations/components/thread-header";

// 発言のあとに after() で返事を作る時間の上限(秒)。このページから呼ぶ Server Action に効く。
// 理由は home/page.tsx と同じ
export const maxDuration = 120;

// 1つの投稿と、それに続く会話
export default function PostPage({ params }: PageProps<"/posts/[id]">) {
  return (
    <>
      <ThreadHeader />
      <main className="flex w-full flex-1 flex-col pt-4">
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
    </>
  );
}
