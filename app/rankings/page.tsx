import type { Metadata } from "next";
import { RankingsView } from "@/components/market/rankings-view";

export const metadata: Metadata = { title: "Rankings", description: "Collections ranked by floor price across PLUCO Network." };

export default function RankingsPage() {
  return (
    <main>
      <section className="border-b border-line px-5 pb-8 pt-10 sm:px-6">
        <div className="mx-auto max-w-[1180px]">
          <p className="eyebrow">Rankings</p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <h1 className="text-[34px] leading-[1.05] sm:text-[42px]">Collections by floor.</h1>
            <p className="max-w-[340px] text-[13px] leading-6 text-mute">Floor is the lowest active ask. Volume, owners and the 7d change on curated collections are demo figures; the V1 contracts do not report them for chain collections, so those show a dash.</p>
          </div>
        </div>
      </section>
      <section className="px-5 py-7 sm:px-6">
        <div className="mx-auto max-w-[1180px]">
          <RankingsView />
        </div>
      </section>
    </main>
  );
}
