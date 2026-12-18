import { notFound } from "next/navigation";
import { PendingReplyRefresher } from "@/features/ai-replies/components/pending-reply-refresher";
import { MessageForm } from "@/features/conversations/components/message-form";
import { getConversation } from "@/features/conversations/data/get-conversation";
import type { AiReplyStatus } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/session";

// URL の ID は bigint の列と比べるので、数字以外や大きすぎる値は DB に渡さない
function parsePostId(id: string): number | null {
  const postId = Number(id);
  return /^[1-9]\d*$/.test(id) && Number.isSafeInteger(postId) ? postId : null;
}

// 仮の見た目。本番の画面ができたら差し替える。
// セッションを読むので <Suspense> の中に、入力中の文を使うので MessageDraftProvider の中に置く
export async function Conversation({ id }: { id: string }) {
  const user = await getCurrentUser();
  const postId = parsePostId(id);
  const conversation =
    postId === null ? null : await getConversation(user.id, postId);
  if (!conversation) {
    notFound();
  }

  const { post, reply, messages, sentCount, remainingMessages } = conversation;
  const isWaiting = messages.some(({ status }) => status === "pending");

  return (
    <div className="flex w-full flex-col gap-4">
      {(isWaiting || reply.status === "pending") && <PendingReplyRefresher />}
      <p className="whitespace-pre-wrap break-words rounded-md border p-4">
        {post.content}
      </p>
      <ul className="flex flex-col gap-3">
        <li>
          <CharacterMessage character={reply.character} message={reply} />
        </li>
        {messages.map((message) => (
          <li key={message.id}>
            {message.role === "user" ? (
              <p className="ml-8 whitespace-pre-wrap break-words rounded-md border p-3 text-sm">
                {message.content}
              </p>
            ) : (
              <CharacterMessage character={reply.character} message={message} />
            )}
          </li>
        ))}
      </ul>
      {reply.status === "done" &&
        (remainingMessages > 0 ? (
          <>
            <p className="text-sm text-muted-foreground">
              あと{remainingMessages}回話せます
            </p>
            <MessageForm
              aiReplyId={reply.id}
              sentCount={sentCount}
              isWaiting={isWaiting}
            />
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            この会話はここまでです。
          </p>
        ))}
    </div>
  );
}

function CharacterMessage({
  character,
  message,
}: {
  character: string;
  message: { status: AiReplyStatus; content: string | null };
}) {
  return (
    <div className="mr-8 rounded-md bg-muted p-3 text-sm">
      <p className="text-muted-foreground">{character}</p>
      {message.status === "done" && (
        <p className="whitespace-pre-wrap break-words">{message.content}</p>
      )}
      {message.status === "pending" && <p>考え中…</p>}
      {message.status === "failed" && <p>返事を作れませんでした。</p>}
    </div>
  );
}

/** Conversation を読み込んでいる間に出す仮の表示 */
export function ConversationSkeleton() {
  return (
    <div role="status" className="flex w-full flex-col gap-4">
      <span className="sr-only">会話を読み込んでいます</span>
      <div aria-hidden="true" className="contents">
        <span className="block h-16 rounded-md bg-muted-foreground/10 motion-safe:animate-pulse" />
        <span className="mr-8 block h-24 rounded-md bg-muted motion-safe:animate-pulse" />
      </div>
    </div>
  );
}
