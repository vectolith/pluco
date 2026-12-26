import type { Metadata } from "next";
import { Hero } from "@/components/hero";
import {
  CreatorCta,
  CreatorFaq,
  CreatorFeatures,
  CreatorSteps,
} from "@/components/creator-pitch";
import { ProtocolStats } from "@/components/protocol-stats";
import { LiveCollections } from "@/components/live-collections";
import { HomeShowcase } from "@/components/home-showcase";

export const metadata: Metadata = {
  description:
    "PLUCO is where independent creators launch a collection, mint up to 200 pieces and earn royalties on every resale — onchain, on Base.",
};

export default function HomePage() {
  return (
    <main>
      <Hero />

      <section className="border-b border-line">
        <div className="wrap py-12 sm:py-16">
          <div className="mx-auto max-w-[640px] text-center">
            <p className="eyebrow">Onchain, right now</p>
            <h2 className="mt-3 text-balance text-[26px] leading-[1.08] sm:text-[34px]">
              A live market, not a waitlist.
            </h2>
          </div>
          <div className="mt-8">
            <ProtocolStats />
          </div>
        </div>
      </section>

      <CreatorSteps />
      <CreatorFeatures />

      <section className="section-pad border-t border-line">
        <div className="wrap">
          <div className="mx-auto mb-8 max-w-[640px] text-center">
            <p className="eyebrow">Collections</p>
            <h2 className="mt-4 text-balance text-[32px] leading-[1.05] sm:text-[44px]">
              Opened by creators, owned by creators.
            </h2>
            <p className="mt-4 text-[14px] leading-7 text-mute">
              Every collection registered on Base shows up here straight from the chain.
            </p>
          </div>
          <LiveCollections limit={6} />
        </div>
      </section>

      <HomeShowcase
        eyebrow="Fresh on the market"
        title="Art you can collect right now."
        body="Pieces currently listed on PLUCO, read live from Base."
      />
      <CreatorFaq />
      <CreatorCta />
    </main>
  );
}
