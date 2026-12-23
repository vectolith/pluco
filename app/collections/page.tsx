import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { LiveCollections } from "@/components/live-collections";

export const metadata: Metadata = { title: "Collections" };

export default function CollectionsPage() {
  return (
    <main>
      <PageHero
        eyebrow="Discover"
        title="Collections, considered."
        body="Explore collections currently registered on Base. The live registry is the source of truth; PLUCO does not substitute sample collections or fabricated inventory."
      />
      <section className="px-5 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <p className="eyebrow">Registered on Base</p>
          <div className="mt-4">
            <LiveCollections limit={12} />
          </div>
        </div>
      </section>
      <section className="wrap pb-24 pt-16">
        <div className="border-t border-line pt-8">
          <p className="eyebrow">Editorial directory</p>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-body">There are no editorial collection profiles published yet. This section will show profiles only when their details and status are ready to be published.</p>
        </div>
      </section>
    </main>
  );
}
