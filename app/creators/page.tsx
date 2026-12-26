import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import {
  CreatorCta,
  CreatorFaq,
  CreatorFeatures,
  CreatorSteps,
} from "@/components/creator-pitch";

export const metadata: Metadata = {
  title: "Creators",
  description:
    "Launch a collection on PLUCO, mint up to 200 pieces on Base and earn royalties on every resale.",
};

export default function CreatorsPage() {
  return (
    <main>
      <PageHero
        eyebrow="Creators"
        title="A place for work worth discovering."
        body="Launch your own collection on Base, mint up to 200 pieces and keep earning a royalty every time your work is resold. No applications, no invites — bring the work and open the door."
      />
      <section className="border-b border-line">
        <div className="wrap flex flex-wrap items-center justify-center gap-3 py-6">
          <Link href="/mint" className="btn btn-light h-11 px-5 text-[13px]">
            Start a collection <ArrowRight size={14} />
          </Link>
          <Link href="/explore" className="btn-secondary h-11 px-5 text-[13px]">
            See what collectors are buying
          </Link>
        </div>
      </section>
      <CreatorSteps showMore={false} />
      <CreatorFeatures />
      <CreatorFaq />
      <CreatorCta />
    </main>
  );
}
