import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 bg-gradient-to-br from-indigo-50 via-white to-sky-50 px-6 text-center dark:from-zinc-950 dark:via-black dark:to-zinc-950">
      <h1 className="text-5xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
        StudyLens
      </h1>
      <p className="max-w-md text-lg text-zinc-600 dark:text-zinc-400">
        Snap a page, spot the mistakes, get it solved.
      </p>
      <Link
        href="/studylens"
        className="rounded-full bg-indigo-600 px-8 py-3 text-base font-semibold text-white shadow-lg shadow-indigo-600/30 transition-colors hover:bg-indigo-500"
      >
        Try StudyLens
      </Link>
    </div>
  );
}
