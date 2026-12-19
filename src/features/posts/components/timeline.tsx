import Link from "next/link";
import { MessageIcon } from "@/components/icons";
import { CharacterIcon } from "@/features/ai-replies/components/character-icon";
import { PendingReplyRefresher } from "@/features/ai-replies/components/pending-reply-refresher";
import {
  getTimeline,
  type TimelinePost,
} from "@/features/posts/data/get-timeline";
import { splitTag } from "@/features/posts/tags";
import { getCharacterName } from "@/lib/ai/characters";
import { getCurrentUser } from "@/lib/session";

const TIME_ZONE = "Asia/Tokyo";

// 日ごとにまとめるための "2026-12-18" の形の文字列
const dayKeyFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const timeFormat = new Intl.DateTimeFormat("ja-JP", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
});
const dayFormat = new Intl.DateTimeFormat("ja-JP", {
  timeZone: TIME_ZONE,
  month: "long",
  day: "numeric",
  weekday: "short",
});
const dayWithYearFormat = new Intl.DateTimeFormat("ja-JP", {
  timeZone: TIME_ZONE,
  dateStyle: "medium",
});

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

type DayGroup = { key: string; label: string; posts: TimelinePost[] };

/** 新しい順の投稿を、日本時間の日付ごとにまとめる */
function groupByDay(posts: TimelinePost[], now: Date): DayGroup[] {
  const today = dayKeyFormat.format(now);
  // 日本時間には夏時間がないので、24時間前は必ず前の日になる
  const yesterday = dayKeyFormat.format(new Date(now.getTime() - ONE_DAY_MS));
  const thisYear = today.slice(0, 4);

  const groups: DayGroup[] = [];
  for (const post of posts) {
    const key = dayKeyFormat.format(post.createdAt);
    const last = groups.at(-1);
    if (last?.key === key) {
      last.posts.push(post);
      continue;
    }
    let label: string;
    if (key === today) {
      label = "今日";
    } else if (key === yesterday) {
      label = "きのう";
    } else if (key.startsWith(thisYear)) {
      label = dayFormat.format(post.createdAt);
    } else {
      label = dayWithYearFormat.format(post.createdAt);
    }
    groups.push({ key, label, posts: [post] });
  }
  return groups;
}

// セッションを読むので <Suspense> の中に置く
export async function Timeline() {
  const user = await getCurrentUser();
  const timeline = await getTimeline(user.id);

  if (timeline.length === 0) {
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        まだ投稿がありません。今日やったことを1行書いてみましょう。
      </p>
    );
  }

  // セッションを読んだあとなので、リクエストのたびの現在時刻になる
  const groups = groupByDay(timeline, new Date());

  return (
    <>
      {timeline.some(({ reply }) => reply.status === "pending") && (
        <PendingReplyRefresher />
      )}
      <div className="flex w-full flex-col md:-mx-14 md:w-auto md:self-stretch">
        {groups.map((group) => (
          <section
            key={group.key}
            aria-label={group.label}
            className="border-t border-muted-foreground/15"
          >
            <h2 className="pt-4 text-[0.8125rem] font-bold text-muted-foreground md:px-14">
              {group.label}
            </h2>
            <ul className="flex flex-col">
              {group.posts.map((post) => (
                <li
                  key={post.id}
                  className="border-b border-muted-foreground/15 py-4 last:border-b-0 md:px-14"
                >
                  <PostItem post={post} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

function PostItem({ post }: { post: TimelinePost }) {
  const { tag, body } = splitTag(post.content);

  return (
    <article className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <time
          dateTime={post.createdAt.toISOString()}
          className="text-[0.8125rem] text-muted-foreground tabular-nums"
        >
          {timeFormat.format(post.createdAt)}
        </time>
        {tag && (
          <span className="rounded-full bg-muted-foreground/10 px-2.5 py-0.5 text-xs text-muted-foreground">
            #{tag}
          </span>
        )}
      </div>
      <p className="whitespace-pre-wrap break-words text-[0.9375rem] leading-[1.8]">
        {body}
      </p>
      <Reply postId={post.id} reply={post.reply} />
    </article>
  );
}

function Reply({
  postId,
  reply,
}: {
  postId: number;
  reply: TimelinePost["reply"];
}) {
  const characterName = getCharacterName(reply.character);

  if (reply.status === "pending") {
    return (
      <div
        role="status"
        className="mt-1 ml-6 flex items-center gap-2.5 rounded-2xl border border-dashed border-accent-foreground/40 px-4 py-3 text-[0.8125rem] text-accent-foreground"
      >
        <span aria-hidden="true" className="flex gap-1">
          <span className="size-1.5 animate-pulse rounded-full bg-accent-foreground" />
          <span className="size-1.5 animate-pulse rounded-full bg-accent-foreground/60 [animation-delay:200ms]" />
          <span className="size-1.5 animate-pulse rounded-full bg-accent-foreground/30 [animation-delay:400ms]" />
        </span>
        {characterName}が過去の投稿を読んでいます…
      </div>
    );
  }

  if (reply.status === "failed") {
    return (
      <p className="mt-1 ml-6 rounded-2xl bg-muted-foreground/5 px-4 py-3 text-[0.8125rem] text-muted-foreground">
        {characterName}が返信できませんでした。
      </p>
    );
  }

  return (
    <div className="mt-1 ml-6 flex flex-col gap-2 rounded-2xl bg-accent p-4">
      <p className="flex items-center gap-1.5 text-[0.8125rem] font-bold text-accent-foreground">
        <CharacterIcon character={reply.character} className="size-4" />
        {characterName}
      </p>
      <p className="whitespace-pre-wrap break-words text-sm leading-[1.8]">
        {reply.content}
      </p>
      <Link
        href={`/posts/${postId}`}
        className="flex w-fit items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs text-accent-foreground transition-opacity hover:opacity-80"
      >
        <MessageIcon className="size-3.5" />
        会話する
      </Link>
    </div>
  );
}
