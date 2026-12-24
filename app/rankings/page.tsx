import type { Metadata } from "next";
import { RankingsView } from "@/components/market/rankings-view";

export const metadata: Metadata = { title: "Rankings", description: "Collections ranked by floor price across PLUCO Network." };

export default function RankingsPage() {
  return (
    <main>
      <section className="relative overflow-hidden border-b border-line text-center">
        <div className="wrap relative flex flex-col items-center py-10 sm:py-12">
          <p className="eyebrow">Rankings</p>
          <h1 className="mt-3 text-[34px] leading-[1.05] sm:text-[44px]">Top collections</h1>
          <p className="mt-3 max-w-[620px] text-[13px] leading-6 text-mute">
            Collections ranked using available live marketplace data. Metrics not exposed by the contracts are not estimated.
          </p>
        </div>
      </section>
      <section className="wrap py-8">
        <div className="mx-auto w-full max-w-[1180px]">
          <RankingsView />
        </div>
      </section>
    </main>
  );
}
