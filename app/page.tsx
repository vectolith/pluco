import Link from "next/link";
import { Hero } from "@/components/hero";
import { TrendingStrip } from "@/components/market/trending-strip";
import { HomeShowcase } from "@/components/home-showcase";

export default function HomePage() {
  return (
    <main>
      <Hero />
      <HomeShowcase />
      <TrendingStrip />

      <section className="border-t border-line bg-surface/40">
        <div className="wrap flex flex-col items-center py-16 text-center sm:py-20">
          <p className="eyebrow">Make it yours</p>
          <h2 className="mt-4 max-w-[640px] text-balance text-[30px] leading-[1.08] sm:text-[42px]">
            Your next favourite piece is waiting.
          </h2>
          <p className="mt-4 max-w-[460px] text-[14px] leading-7 text-mute">
            Explore the work. Find your piece. Or bring your own collection to PLUCO.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/explore" className="btn h-11">Explore art</Link>
            <Link href="/mint" className="btn-secondary h-11">Create a piece</Link>
            <Link href="/trade" className="btn-secondary h-11">Trade tokens</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
