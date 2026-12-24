import type { Metadata } from "next";
import { ActivityView } from "@/components/market/activity-view";

export const metadata: Metadata = { title: "Activity", description: "Onchain listing, price-update, delisting and sale events from the deployed Base marketplace." };

export default function ActivityPage() {
  return (
    <main>
      <section className="border-b border-line text-center">
        <div className="wrap flex flex-col items-center py-10 sm:py-12">
          <p className="eyebrow">Activity</p>
          <h1 className="mt-3 text-balance text-[34px] leading-[1.05] sm:text-[42px]">What the market is doing.</h1>
          <p className="mt-3 max-w-[520px] text-[13px] leading-6 text-mute">
            Recent marketplace activity recorded on Base.
          </p>
        </div>
      </section>
      <section className="wrap py-8">
        <div className="mx-auto w-full max-w-[1180px]">
          <ActivityView />
        </div>
      </section>
    </main>
  );
}
