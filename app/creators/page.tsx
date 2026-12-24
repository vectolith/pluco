import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { Button } from "@/components/button";

export const metadata: Metadata = { title: "Creators" };

export default function CreatorsPage() {
  return (
    <main>
      <PageHero
        eyebrow="Creators"
        title="A place for work worth discovering."
        body="Explore collections, find new artists and bring your own artwork to PLUCO. Every collection is presented with its onchain details so collectors can make informed decisions."
      />
      <section className="wrap pb-24 pt-10">
        <div className="grid gap-5 border-y border-line py-8 sm:grid-cols-3">
          <div>
            <p className="eyebrow">Explore</p>
            <h2 className="mt-3 text-xl">Find new work.</h2>
            <p className="mt-2 text-sm leading-6 text-mute">Browse artwork across the marketplace and discover collections worth following.</p>
            <Button href="/explore" variant="secondary" className="mt-5">Explore artwork</Button>
          </div>
          <div>
            <p className="eyebrow">Collect</p>
            <h2 className="mt-3 text-xl">Support artists.</h2>
            <p className="mt-2 text-sm leading-6 text-mute">Collect pieces directly through wallet-based ownership on Base.</p>
            <Button href="/collections" variant="secondary" className="mt-5">Browse collections</Button>
          </div>
          <div>
            <p className="eyebrow">Create</p>
            <h2 className="mt-3 text-xl">Publish your work.</h2>
            <p className="mt-2 text-sm leading-6 text-mute">Upload artwork, create a collection and manage your work from your account.</p>
            <Button href="/mint" variant="secondary" className="mt-5">Start creating</Button>
          </div>
        </div>
      </section>
    </main>
  );
}
