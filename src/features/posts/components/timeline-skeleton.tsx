import { cn } from "@/lib/utils";

// 本文の行の長さ。投稿ごとに変えて、それらしく見せる。最初の投稿にだけ返信の枠を出す
const POSTS = [
  { id: 1, lines: ["w-11/12", "w-2/3"], hasReply: true },
  { id: 2, lines: ["w-3/4"], hasReply: false },
  { id: 3, lines: ["w-full", "w-1/2"], hasReply: false },
];

function Bar({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "block rounded-full bg-muted-foreground/10 motion-safe:animate-pulse",
        className,
      )}
    />
  );
}

/** タイムラインを読み込んでいる間に出す、投稿の形をした仮の表示 */
export function TimelineSkeleton() {
  return (
    <div
      role="status"
      className="flex w-full flex-col md:-mr-6 md:-ml-14 md:w-auto md:self-stretch"
    >
      <span className="sr-only">投稿を読み込んでいます</span>
      <div
        aria-hidden="true"
        className="border-t border-muted-foreground/15 pt-4"
      >
        <Bar className="h-3.5 w-12 md:ml-14" />
        <ul className="flex flex-col">
          {POSTS.map(({ id, lines, hasReply }) => (
            <li
              key={id}
              className="flex flex-col gap-2 border-b border-muted-foreground/15 py-4 last:border-b-0 md:pr-6 md:pl-14"
            >
              <Bar className="h-3.5 w-10" />
              <div className="flex flex-col gap-2 py-1">
                {lines.map((width) => (
                  <Bar key={width} className={cn("h-4", width)} />
                ))}
              </div>
              {hasReply && (
                <span className="mt-1 ml-6 block h-20 rounded-2xl bg-accent/70 motion-safe:animate-pulse" />
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
