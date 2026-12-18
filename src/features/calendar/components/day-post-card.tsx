import Link from "next/link";
import type { CalendarPost } from "@/features/calendar/data/get-activity";
import { splitTag } from "@/features/posts/tags";
import { cn } from "@/lib/utils";

// タイムラインのカードとは見た目も役割も違う(本文は2行まで、返信は状態だけ)ので、
// posts のコンポーネントは使わず、ふりかえり用に分けて持つ

const REPLY_LABELS: Record<CalendarPost["replyStatus"], string> = {
  pending: "すなAIが返事を書いています…",
  done: "すなAIの返事あり",
  failed: "返事を作れませんでした",
};

/** ふりかえりで選んだ日の、1つの投稿。押すとその投稿と会話の画面を開く */
export function DayPostCard({ post }: { post: CalendarPost }) {
  const { tag, body } = splitTag(post.content);

  return (
    <Link
      href={`/posts/${post.id}`}
      className="block rounded-xl border bg-card px-4 py-3 transition-colors hover:bg-accent/40"
    >
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <time dateTime={`${post.date}T${post.time}`}>{post.time}</time>
        {tag && (
          <span className="rounded-full bg-muted-foreground/10 px-2 py-0.5">
            #{tag}
          </span>
        )}
      </div>
      <p className="mt-1 line-clamp-2 text-[0.9375rem] leading-relaxed break-words whitespace-pre-wrap">
        {body}
      </p>
      <p
        className={cn(
          "mt-1.5 text-xs",
          post.replyStatus === "failed"
            ? "text-muted-foreground"
            : "text-accent-foreground",
        )}
      >
        {REPLY_LABELS[post.replyStatus]}
      </p>
    </Link>
  );
}
