import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { CreatorClaimForm } from "@/components/creator-claim-form";
import { CreatorClaimHistory } from "@/components/creator-claim-history";

export const metadata: Metadata = {
  title: "Creator claims",
  description: "Submit a wallet-signed authorship claim on PLUCO. A signature is not independent verification.",
};

export default function CreatorClaimsPage() {
  return (
    <main>
      <PageHero
        eyebrow="Attribution"
        title="Creator claims, with clear evidence boundaries."
        body="PLUCO separates a creator&apos;s signed claim from collection control and independent review. A wallet signature records who authorized a statement; it does not establish legal identity or prove the statement is true."
      />
      <section className="wrap py-14">
        <CreatorClaimForm />
        <CreatorClaimHistory />
        <div className="mt-8 grid gap-6 border-t border-line pt-8 md:grid-cols-2">
          <div>
            <h2 className="text-lg font-semibold">What this records</h2>
            <p className="mt-2 text-sm leading-6 text-body">The collection address, claim scope, signing wallet, statement digest, optional artwork digest and evidence-document URI, nonce and expiry are bound to an EIP-712 authorization and submitted to the configured attestation contract.</p>
          </div>
          <div>
            <h2 className="text-lg font-semibold">What this does not establish</h2>
            <p className="mt-2 text-sm leading-6 text-body">It does not verify a person&apos;s civil identity, copyright ownership, originality or truthfulness. PLUCO does not currently offer independent creator review. Competing claims must be considered separately.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
