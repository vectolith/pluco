import type { Metadata } from "next";
import { ActivityView } from "@/components/market/activity-view";

export const metadata: Metadata = { title: "Activity", description: "Onchain listing, price-update, delisting and sale events from the deployed Base marketplace." };

export default function ActivityPage() {
  return (
    <main>
      <section className="border-b border-line px-5 pb-8 pt-10 sm:px-6">
        <div className="mx-auto max-w-[1180px]">
          <p className="eyebrow">Activity</p>
          <h1 className="mt-3 text-[34px] leading-[1.05] sm:text-[42px]">What the market is doing.</h1>
        </div>
      </section>
      <section className="px-5 py-7 sm:px-6">
        <div className="mx-auto max-w-[1180px]">
          <ActivityView />
        </div>
      </section>
    </main>
  );
}
