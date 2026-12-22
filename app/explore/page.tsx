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
      <section className="border-b border-line px-5 pb-8 pt-10 sm:px-6">
        <div className="mx-auto max-w-[1180px]">
          <p className="eyebrow">Explore</p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <h1 className="max-w-[620px] text-[34px] leading-[1.05] sm:text-[42px]">Every piece, one market.</h1>
            <p className="max-w-[360px] text-[13px] leading-6 text-mute">
              Live listings from the marketplace contract on Base, alongside the curated inventory that ships with the network.
            </p>
          </div>
        </div>
      </section>

      <section className="px-5 py-7 sm:px-6">
        <div className="mx-auto max-w-[1180px]">
              <Suspense fallback={null}>
                <ExploreView />
              </Suspense>
        </div>
      </section>
    </main>
  );
}
