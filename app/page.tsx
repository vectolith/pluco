import Link from "next/link";
import { Hero } from "@/components/hero";

export default function HomePage() {
  return (
    <main>
      <Hero />

      <section className="border-t border-line">
        <div className="wrap grid gap-10 py-16 sm:grid-cols-3 sm:py-20">
          <div>
            <p className="eyebrow">What it is</p>
            <h2 className="mt-4 text-[22px] leading-tight">A marketplace for independent art</h2>
            <p className="mt-3 text-[14px] leading-7 text-mute">
              Creators launch their own collections. Collectors find work they want to keep.
            </p>
          </div>
          <div>
            <p className="eyebrow">How it works</p>
            <h2 className="mt-4 text-[22px] leading-tight">Collections, owned by their creators</h2>
            <p className="mt-3 text-[14px] leading-7 text-mute">
              Each collection holds up to 200 pieces, minted by its creator, with a royalty on every resale.
            </p>
          </div>
          <div>
            <p className="eyebrow">For creators</p>
            <h2 className="mt-4 text-[22px] leading-tight">Bring your work and open your collection</h2>
            <p className="mt-3 text-[14px] leading-7 text-mute">
              Pick the chain you want to launch on, add your art, and your collection is live.
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="wrap flex flex-col items-center py-16 text-center sm:py-20">
          <p className="eyebrow">Make it yours</p>
          <h2 className="mt-4 max-w-[640px] text-balance text-[30px] leading-[1.08] sm:text-[42px]">
            Your next favourite piece is waiting.
          </h2>
          <p className="mt-4 max-w-[460px] text-[14px] leading-7 text-mute">
            Join the platform to explore, collect and create.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/app" className="btn h-11">Join</Link>
            <Link href="/creators" className="btn-secondary h-11">For creators</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
