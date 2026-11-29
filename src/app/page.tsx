import { Suspense } from "react";
import { getPublishedPostCount, TABNEWS_URL } from "@/lib/tabnews";
import { ConfettiBurst } from "./confetti-burst";

// The count comes from the TabNews API on every request. A Suspense boundary
// lets the rest of the page stream first, so the API does not delay it.
async function PostCount() {
  const postCount = await getPublishedPostCount();

  if (postCount === null) {
    return <>The post count is not available right now.</>;
  }

  return (
    <>
      <strong className="text-2xl font-semibold tabular-nums">
        {postCount.toLocaleString("en-US")}
      </strong>{" "}
      posts published on TabNews so far.
    </>
  );
}

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <ConfettiBurst />

      <div className="flex max-w-xl flex-col items-center gap-6 text-center">
        <span className="rounded-full border border-current/20 px-3 py-1 text-sm font-medium">
          🚧 Under Construction
        </span>

        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          We’re rebuilding TabNews right now.
        </h1>

        <p className="text-lg leading-8 opacity-80">
          It’s a place on the internet for people who work in tech and want
          content they can put to use.
        </p>

        {/* Full width and a 32px line fit both the fallback and the count, so
            the swap does not move this line or the link below. */}
        <p className="min-h-8 self-stretch text-base leading-8">
          <Suspense
            fallback={<span className="opacity-60">Counting posts…</span>}
          >
            <PostCount />
          </Suspense>
        </p>

        <a
          href={TABNEWS_URL}
          className="font-medium underline underline-offset-4 hover:opacity-70"
        >
          Visit the official TabNews site →
        </a>
      </div>
    </main>
  );
}
