export const metadata = { title: "Feed" };

export default function AppFeed() {
  return (
    <main>
      <p className="text-[11px] uppercase tracking-[.28em] text-faint">Feed</p>
      <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">What is new</h1>
      <p className="mt-3 max-w-[520px] text-sm leading-6 text-body">
        New work from creators you follow, and activity from people you collect with.
      </p>
    </main>
  );
}
