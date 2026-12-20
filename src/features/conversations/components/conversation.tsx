import Link from "next/link";
import { notFound } from "next/navigation";
import { LinkIcon } from "@/components/icons";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CharacterIcon } from "@/features/ai-replies/components/character-icon";
import { PendingReplyRefresher } from "@/features/ai-replies/components/pending-reply-refresher";
import { MessageForm } from "@/features/conversations/components/message-form";
import {
  type Conversation as ConversationData,
  getConversation,
} from "@/features/conversations/data/get-conversation";
import { splitTag } from "@/features/posts/tags";
import { getCharacterName } from "@/lib/ai/characters";
import type { AiCharacter, AiReplyStatus } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/session";

const TIME_ZONE = "Asia/Tokyo";

const yearFormat = new Intl.DateTimeFormat("ja-JP", {
  timeZone: TIME_ZONE,
  year: "numeric",
});
// 12月11日 16:20
const dateTimeFormat = new Intl.DateTimeFormat("ja-JP", {
  timeZone: TIME_ZONE,
  month: "long",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});
// 12月3日
const dateFormat = new Intl.DateTimeFormat("ja-JP", {
  timeZone: TIME_ZONE,
  month: "long",
  day: "numeric",
});
// 2025年12月3日
const dateWithYearFormat = new Intl.DateTimeFormat("ja-JP", {
  timeZone: TIME_ZONE,
  dateStyle: "long",
});

/** 日付を「12月3日」の形にする。今年でなければ年も付ける */
function formatDate(date: Date, now: Date): string {
  return yearFormat.format(date) === yearFormat.format(now)
    ? dateFormat.format(date)
    : dateWithYearFormat.format(date);
}

/**
 * 類似度がこれ以上の投稿を「とても近い」、それより下を「近い」と表示する。
 * 根拠にする投稿は 0.65 以上なので(src/lib/rag/related-posts.ts)、その上の目安として仮に決めた値
 */
const VERY_SIMILAR = 0.8;

// URL の ID は bigint の列と比べるので、数字以外や大きすぎる値は DB に渡さない
function parsePostId(id: string): number | null {
  const postId = Number(id);
  return /^[1-9]\d*$/.test(id) && Number.isSafeInteger(postId) ? postId : null;
}

// セッションを読むので <Suspense> の中に、入力中の文を使うので MessageDraftProvider の中に置く
export async function Conversation({ id }: { id: string }) {
  const user = await getCurrentUser();
  const postId = parsePostId(id);
  const conversation =
    postId === null ? null : await getConversation(user.id, postId);
  if (!conversation) {
    notFound();
  }

  const { post, reply, messages, relatedPosts, sentCount, remainingMessages } =
    conversation;
  const characterName = getCharacterName(reply.character);
  const isWaiting = messages.some(({ status }) => status === "pending");
  const { tag, body } = splitTag(post.content);
  // セッションを読んだあとなので、リクエストのたびの現在時刻になる
  const now = new Date();

  return (
    <div className="flex w-full flex-1 flex-col">
      {(isWaiting || reply.status === "pending") && <PendingReplyRefresher />}
      <div className="mx-auto flex w-full max-w-xl flex-col">
        <article className="flex flex-col gap-2 px-4 pb-4">
          <div className="flex items-center gap-2">
            <time
              dateTime={post.createdAt.toISOString()}
              className="text-[0.8125rem] text-muted-foreground tabular-nums"
            >
              {dateTimeFormat.format(post.createdAt)}
            </time>
            {tag && (
              <span className="rounded-full bg-muted-foreground/10 px-2.5 py-0.5 text-xs text-muted-foreground">
                #{tag}
              </span>
            )}
            {reply.status === "done" && relatedPosts.length > 0 && (
              <RelatedPosts
                character={characterName}
                posts={relatedPosts}
                now={now}
              />
            )}
          </div>
          <p className="whitespace-pre-wrap break-words text-base leading-[1.8]">
            {body}
          </p>
        </article>
        {/* 元の投稿と、返信・会話の区切り */}
        <ul className="flex flex-col gap-3 border-t border-muted-foreground/15 px-4 pt-4 pb-6 md:-mx-8 md:px-12">
          <li>
            <CharacterMessage
              character={reply.character}
              message={reply}
              pendingText={`${characterName}が過去の投稿を読んでいます…`}
            />
          </li>
          {messages.map((message) => (
            <li key={message.id}>
              {message.role === "user" ? (
                <p className="ml-12 whitespace-pre-wrap break-words rounded-2xl border border-muted-foreground/15 bg-white px-4 py-3 text-sm leading-[1.8]">
                  {message.content}
                </p>
              ) : (
                <CharacterMessage
                  character={reply.character}
                  message={message}
                  pendingText={`${characterName}が考えています…`}
                />
              )}
            </li>
          ))}
        </ul>
      </div>
      {/* スマホでは下に固定したナビに隠れないよう、ナビの上に止める。画面の下の余白はナビが持つ */}
      {reply.status === "done" && (
        <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] mt-auto w-full border-t border-muted-foreground/15 bg-background/95 backdrop-blur md:bottom-0">
          <div className="mx-auto w-full max-w-xl px-4 pt-3 pb-3 md:pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {remainingMessages > 0 ? (
              <MessageForm
                aiReplyId={reply.id}
                character={characterName}
                sentCount={sentCount}
                remainingMessages={remainingMessages}
                isWaiting={isWaiting}
              />
            ) : (
              <p className="py-2 text-center text-[0.8125rem] text-muted-foreground">
                この会話はここまでです。
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function CharacterMessage({
  character,
  message,
  pendingText,
}: {
  character: AiCharacter;
  message: { status: AiReplyStatus; content: string | null };
  pendingText: string;
}) {
  if (message.status === "pending") {
    return (
      <div
        role="status"
        className="ml-6 flex items-center gap-2.5 rounded-2xl border border-dashed border-accent-foreground/40 px-4 py-3 text-[0.8125rem] text-accent-foreground"
      >
        <span aria-hidden="true" className="flex gap-1">
          <span className="size-1.5 animate-pulse rounded-full bg-accent-foreground" />
          <span className="size-1.5 animate-pulse rounded-full bg-accent-foreground/60 [animation-delay:200ms]" />
          <span className="size-1.5 animate-pulse rounded-full bg-accent-foreground/30 [animation-delay:400ms]" />
        </span>
        {pendingText}
      </div>
    );
  }

  if (message.status === "failed") {
    return (
      <p className="ml-6 rounded-2xl bg-muted-foreground/5 px-4 py-3 text-[0.8125rem] text-muted-foreground">
        {getCharacterName(character)}が返事を作れませんでした。
      </p>
    );
  }

  return (
    <div className="ml-6 flex flex-col gap-2 rounded-2xl bg-accent p-4">
      <p className="flex items-center gap-1.5 text-[0.8125rem] font-bold text-accent-foreground">
        <CharacterIcon character={character} className="size-4" />
        {getCharacterName(character)}
      </p>
      <p className="whitespace-pre-wrap break-words text-sm leading-[1.8]">
        {message.content}
      </p>
    </div>
  );
}

/**
 * 最初の返信が根拠にした過去の投稿。元の投稿の日付の段の右端に小さく出し、
 * カーソルを合わせる(タッチでは押す)と一覧が開く。一覧の投稿を押すとそのスレッドを開く
 */
function RelatedPosts({
  character,
  posts,
  now,
}: {
  character: string;
  posts: ConversationData["relatedPosts"];
  now: Date;
}) {
  return (
    <Popover>
      <PopoverTrigger
        openOnHover
        delay={150}
        className="ml-auto flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs text-accent-foreground transition-colors hover:bg-accent data-popup-open:bg-accent"
      >
        <LinkIcon className="size-3.5" />
        {character}が読んだ投稿 {posts.length}件
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="max-h-[min(28rem,var(--available-height))] w-80 gap-3 overflow-y-auto rounded-2xl p-4"
      >
        <div className="flex flex-col gap-1">
          <PopoverTitle className="flex items-center gap-1.5 text-sm font-bold">
            <LinkIcon className="size-4 text-accent-foreground" />
            {character}が読んだ投稿
          </PopoverTitle>
          <PopoverDescription className="text-xs">
            この返事を書くときに参考にした、あなたの過去の投稿です
          </PopoverDescription>
        </div>
        <ul className="flex flex-col gap-2">
          {posts.map((post) => {
            const { tag, body } = splitTag(post.content);
            return (
              <li key={post.id}>
                <Link
                  href={`/posts/${post.id}`}
                  className="flex flex-col gap-1.5 rounded-xl border border-muted-foreground/20 bg-white p-3 transition-colors hover:border-accent-foreground/40"
                >
                  <div className="flex items-center gap-2">
                    <p className="flex-1 text-xs text-muted-foreground">
                      <time
                        dateTime={post.createdAt.toISOString()}
                        className="tabular-nums"
                      >
                        {formatDate(post.createdAt, now)}
                      </time>
                      {tag && <> ・ #{tag}</>}
                    </p>
                    {post.similarity !== null && (
                      <SimilarityBadge similarity={post.similarity} />
                    )}
                  </div>
                  <p className="line-clamp-2 whitespace-pre-wrap break-words text-[0.8125rem] leading-[1.7]">
                    {body}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

function SimilarityBadge({ similarity }: { similarity: number }) {
  return similarity >= VERY_SIMILAR ? (
    <span className="shrink-0 rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold text-accent-foreground">
      とても近い
    </span>
  ) : (
    <span className="shrink-0 rounded-full bg-muted-foreground/10 px-2.5 py-0.5 text-xs font-bold text-muted-foreground">
      近い
    </span>
  );
}

/** Conversation を読み込んでいる間に出す、スレッドの形をした仮の表示 */
export function ConversationSkeleton() {
  return (
    <div role="status" className="mx-auto flex w-full max-w-xl flex-col">
      <span className="sr-only">会話を読み込んでいます</span>
      <div aria-hidden="true" className="flex flex-col gap-2 px-4">
        <span className="block h-3.5 w-28 rounded-full bg-muted-foreground/10 motion-safe:animate-pulse" />
        <div className="flex flex-col gap-2 py-1">
          <span className="block h-4 w-11/12 rounded-full bg-muted-foreground/10 motion-safe:animate-pulse" />
          <span className="block h-4 w-2/3 rounded-full bg-muted-foreground/10 motion-safe:animate-pulse" />
        </div>
        <span className="mt-2 ml-6 block h-28 rounded-2xl bg-accent/70 motion-safe:animate-pulse" />
      </div>
    </div>
  );
}
