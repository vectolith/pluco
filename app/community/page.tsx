import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Community" };

export default function CommunityPage() {
  return (
    <main>
      <PageHero
        eyebrow="Community"
        title="Community spaces are not live yet."
        body="PLUCO does not currently operate membership rooms, holder-only sessions or community events. We will publish access details when those services are implemented."
      />
      <section className="wrap py-16">
        <div className="max-w-2xl border border-line bg-surface p-8">
          <p className="eyebrow">Current status</p>
          <h2 className="mt-3 text-2xl font-semibold">No active community spaces</h2>
          <p className="mt-3 text-sm leading-6 text-body">No member counts, gatherings or access promises are displayed until they are backed by live product services.</p>
          <Link href="/contact" className="mt-6 inline-flex border border-line px-4 py-3 text-sm hover:border-line-strong">Contact PLUCO</Link>
        </div>
      </section>
    </main>
  );
}
