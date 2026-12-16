import Link from "next/link";
import { PendingReplyRefresher } from "@/features/ai-replies/components/pending-reply-refresher";
import {
  getTimeline,
  type TimelinePost,
} from "@/features/posts/data/get-timeline";
import { getCurrentUser } from "@/lib/session";

const dateFormat = new Intl.DateTimeFormat("ja-JP", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Asia/Tokyo",
});

// 仮の見た目。本番の画面ができたら差し替える。
// セッションを読むので <Suspense> の中に置く
export async function Timeline() {
  const user = await getCurrentUser();
  const timeline = await getTimeline(user.id);

  if (timeline.length === 0) {
    return <p>まだ投稿がありません。</p>;
  }

  return (
    <>
      {timeline.some(({ reply }) => reply.status === "pending") && (
        <PendingReplyRefresher />
      )}
      <ul className="flex w-full flex-col gap-4">
        {timeline.map((post) => (
          <li key={post.id} className="rounded-md border p-4">
            <p className="text-sm text-muted-foreground">
              {post.author.name}・{dateFormat.format(post.createdAt)}
            </p>
            <p className="whitespace-pre-wrap break-words">{post.content}</p>
            <Reply reply={post.reply} />
            {post.reply.status === "done" && (
              <Link
                href={`/posts/${post.id}`}
                className="mt-2 inline-block text-sm underline"
              >
                会話する
              </Link>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

function Reply({ reply }: { reply: TimelinePost["reply"] }) {
  return (
    <div className="mt-3 rounded-md bg-muted p-3 text-sm">
      <p className="text-muted-foreground">{reply.character}</p>
      {reply.status === "done" && (
        <p className="whitespace-pre-wrap break-words">{reply.content}</p>
      )}
      {reply.status === "pending" && <p>考え中…</p>}
      {reply.status === "failed" && <p>返信できませんでした。</p>}
    </div>
  );
}
