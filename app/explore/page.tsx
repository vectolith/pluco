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
      <section className="relative overflow-hidden border-b border-line text-center">
        <div className="wrap relative flex flex-col items-center py-10 sm:py-12">
          <p className="eyebrow">Explore</p>
          <h1 className="mt-3 text-balance text-[34px] leading-[1.05] sm:text-[44px]">Explore items</h1>
          <p className="mt-3 max-w-[520px] text-[13px] leading-6 text-mute">
            Discover artwork currently listed on the marketplace.
          </p>
        </div>
      </section>
      <section className="wrap py-8">
        <div className="mx-auto w-full max-w-[1320px]">
          <Suspense fallback={null}>
            <ExploreView />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
