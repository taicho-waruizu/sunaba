import Link from "next/link";

// 投稿がないときと、ほかの人の投稿を開いたときに表示する(仮)
export default function PostNotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6">
      <p>投稿が見つかりませんでした。</p>
      <Link href="/home" className="text-sm underline">
        タイムラインに戻る
      </Link>
    </main>
  );
}
