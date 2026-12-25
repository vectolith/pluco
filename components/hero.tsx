"use client";

import Link from "next/link";

export function Hero() {
  return (
    <section className="market-enter relative overflow-hidden border-b border-line">
      <div className="grid-noise absolute inset-0 opacity-25" />
      <div className="wrap relative flex flex-col items-center py-20 text-center sm:py-24 lg:py-28">
        <p className="eyebrow">The art marketplace</p>
        <h1 className="mt-5 max-w-[900px] text-balance text-[40px] font-semibold leading-[1.02] tracking-[-0.055em] sm:text-[58px] lg:text-[72px]">
          Art worth finding.
          <br className="hidden sm:block" /> Pieces worth keeping.
        </h1>
        <p className="mt-5 max-w-[560px] text-[15px] leading-7 text-body sm:text-[16px]">
          Discover independent art, collect what moves you, and share your work with the world.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/app" className="btn h-11">Join</Link>
        </div>
      </div>
    </section>
  );
}
