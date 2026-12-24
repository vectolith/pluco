import type { Metadata } from "next";
import { Suspense } from "react";
import { ExploreView } from "@/components/market/explore-view";

export const metadata: Metadata = {
  title: "Explore",
  description: "Browse every piece listed on PLUCO Network — filter by status, price, category and traits.",
};

export default function ExplorePage() {
  return (
    <main>
      <section className="relative overflow-hidden border-b border-line">
        <div className="pointer-events-none absolute -left-32 -top-40 h-[420px] w-[420px] rounded-full bg-accent/20 blur-[120px]" />
        <div className="wrap relative py-10">
          <p className="eyebrow">Explore</p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <h1 className="text-[34px] leading-[1.05] sm:text-[44px]">Explore items</h1>
            <p className="max-w-[360px] text-[13px] leading-6 text-mute">
              Live listings from the marketplace contract on Base, alongside the curated inventory that ships with the network.
            </p>
          </div>
        </div>
      </section>

      <section className="wrap py-8">
        <Suspense fallback={null}>
          <ExploreView />
        </Suspense>
      </section>
    </main>
  );
}
