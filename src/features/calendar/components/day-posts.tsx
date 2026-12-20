import { DayPostCard } from "@/features/calendar/components/day-post-card";
import type { CalendarPost } from "@/features/calendar/data/get-activity";
import { type DateKey, formatDay } from "@/features/calendar/dates";

/** カレンダーで選んだ日の投稿の一覧 */
export function DayPosts({
  date,
  posts,
}: {
  date: DateKey | null;
  posts: readonly CalendarPost[];
}) {
  if (date === null) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        日付を選ぶと、その日の投稿が表示されます。
      </p>
    );
  }

  return (
    <section aria-labelledby="day-posts-heading" className="flex flex-col">
      <h2 id="day-posts-heading" className="text-sm font-bold">
        {formatDay(date)}の投稿
      </h2>
      {posts.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          この日の投稿はありません。
        </p>
      ) : (
        <ul className="mt-2 flex flex-col gap-2">
          {posts.map((post) => (
            <li key={post.id}>
              <DayPostCard post={post} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
