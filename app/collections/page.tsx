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
        body="Explore collections currently registered on Base."
      />
      <section className="wrap py-12 sm:py-14">
        <div className="mx-auto w-full max-w-[1180px]">
          <div className="mb-6 text-center">
            <p className="eyebrow">Registered on Base</p>
            <h2 className="mt-2 text-[22px] sm:text-[26px]">Explore collections</h2>
          </div>
          <LiveCollections limit={12} />
        </div>
      </section>
      <section className="wrap pb-20 pt-8">
        <div className="mx-auto max-w-[820px] border-t border-line pt-7 text-center">
          <p className="eyebrow">Editorial directory</p>
          <p className="mt-3 text-sm leading-6 text-mute">
            Creator-led collection profiles will appear here when their details are ready to publish.
          </p>
        </div>
      </section>
    </main>
  );
}
