import type { Metadata } from "next";
import { RankingsView } from "@/components/market/rankings-view";

export const metadata: Metadata = { title: "Rankings", description: "Collections ranked by floor price across PLUCO Network." };

export default function RankingsPage() {
  return (
    <main>
      <section className="relative overflow-hidden border-b border-line">
        <div className="pointer-events-none absolute -left-32 -top-40 h-[420px] w-[420px] rounded-full bg-accent/20 blur-[120px]" />
        <div className="wrap relative py-10">
          <p className="eyebrow">Rankings</p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <h1 className="text-[34px] leading-[1.05] sm:text-[44px]">Top collections</h1>
            <p className="max-w-[360px] text-[13px] leading-6 text-mute">Floor is the lowest active ask. The V1 contracts do not expose historical volume, holder counts, top offers, token supply or 7-day floor changes; those values remain unavailable rather than estimated.</p>
          </div>
        </div>
      </section>
      <section className="wrap py-8">
        <RankingsView />
      </section>
    </main>
  );
}
