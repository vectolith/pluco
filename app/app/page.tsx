import Link from "next/link";

export default function AppHome() {
  return (
    <main>
      <p className="text-[11px] uppercase tracking-[.28em] text-faint">Home</p>
      <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">Welcome back</h1>
      <p className="mt-3 max-w-[520px] text-sm leading-6 text-body">
        What you have been collecting, what is new, and where to go next.
      </p>
      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        <Link href="/app/explore" className="glass rounded-2xl px-5 py-4 text-[13px] font-semibold text-paper">Explore</Link>
        <Link href="/app/feed" className="glass rounded-2xl px-5 py-4 text-[13px] font-semibold text-paper">Feed</Link>
        <Link href="/app/wallet" className="glass rounded-2xl px-5 py-4 text-[13px] font-semibold text-paper">Portfolio</Link>
      </div>
    </main>
  );
}
