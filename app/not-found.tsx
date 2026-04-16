import Link from "next/link"

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#0b0b0f] px-6 py-24 text-white">
      <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
        <div className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs uppercase tracking-[0.2em] text-zinc-400">
          Not found
        </div>
        <h1 className="mt-6 text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">
          This Auralis route does not exist.
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-zinc-400">
          The page may have been removed, the document id may be invalid, or the route may never have existed.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/app"
            className="inline-flex h-11 items-center justify-center rounded-full bg-white px-5 text-sm font-medium text-[#091019]"
          >
            Open workspace
          </Link>
          <Link
            href="/app/library"
            className="inline-flex h-11 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] px-5 text-sm font-medium text-white"
          >
            Open library
          </Link>
        </div>
      </div>
    </main>
  )
}
