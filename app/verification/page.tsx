import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { Button } from "@/components/button";

export const metadata: Metadata = {
  title: "Attribution & trust",
  description: "What PLUCO can and cannot establish about collection control and creator attribution.",
};

const signals = [
  {
    title: "Collection controller",
    status: "V2 proposal · not deployed",
    body: "The proposed V2 registry checks that a wallet controls the collection contract and records that wallet. This is an administrative-control signal, not proof that the wallet owner created every artwork.",
  },
  {
    title: "Creator-claimed",
    status: "V2 proposal · not deployed",
    body: "The proposed V2 attestation contract lets a wallet submit a scoped, signed authorship statement with a public evidence reference. The signature proves wallet authorization only; it does not establish identity or authorship.",
  },
  {
    title: "Independent review",
    status: "Not available",
    body: "PLUCO does not currently operate an independent artist-verification service. We do not verify legal identity, copyright ownership, or the truth of an authorship claim.",
  },
];

export default function VerificationPage() {
  return (
    <main>
      <PageHero
        eyebrow="Trust & attribution"
        title="Know what the evidence proves."
        body="PLUCO does not currently offer independent creator verification. We distinguish collection control from authorship so collectors can make informed decisions."
      />

      <section className="wrap py-14">
        <div className="grid gap-px border border-line bg-paper/[.06] md:grid-cols-3">
          {signals.map((signal) => (
            <article key={signal.title} className="bg-surface p-7">
              <p className="text-[10px] uppercase tracking-[.2em] text-faint">{signal.status}</p>
              <h2 className="mt-5 text-xl font-semibold">{signal.title}</h2>
              <p className="mt-3 text-sm leading-6 text-body">{signal.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="wrap pb-20">
        <div className="grid gap-10 border-t border-line pt-10 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-semibold">What the current registry means</h2>
            <p className="mt-4 text-sm leading-6 text-body">
              The deployed V1 registry stores collection information supplied during registration. It does not independently prove who created the work. The stricter V2 controller check is a separate, undeployed proposal and must not be presented as an active product feature.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-semibold">Before you collect</h2>
            <p className="mt-4 text-sm leading-6 text-body">
              Review the collection, token details, seller wallet, contract address and transaction on Base. Check the creator’s public channels independently. Onchain ownership records a token transfer; it does not by itself establish copyright or guarantee value.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href="/claims">Creator claims</Button>
              <Button href="/marketplace">Browse the marketplace</Button>
              <Button href="/protocol" variant="secondary">How PLUCO works</Button>
            </div>
          </div>
        </div>
        <p className="mt-8 text-xs text-faint">
          Report impersonation or a misleading attribution claim through <Link className="link-underline text-paper" href="/contact">PLUCO contact</Link>.
        </p>
      </section>
    </main>
  );
}
