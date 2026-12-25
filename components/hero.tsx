"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useCatalog } from "@/lib/market/use-catalog";
import { formatEth } from "@/lib/market/format";
import { EthIcon } from "./eth-icon";

export function Hero() {
  const { catalog } = useCatalog();

  const featured = useMemo(
    () => (catalog?.items ?? []).filter((item) => item.priceEth !== null && item.image).slice(0, 3),
    [catalog]
  );

  return (
    <section className="market-enter relative overflow-hidden border-b border-line">
      <div className="grid-noise absolute inset-0 opacity-25" />
      <div className="wrap relative flex flex-col items-center py-16 text-center sm:py-20 lg:py-24">
        <p className="eyebrow">The art marketplace</p>
        <h1 className="mt-5 max-w-[900px] text-balance text-[40px] font-semibold leading-[1.02] tracking-[-0.055em] sm:text-[58px] lg:text-[72px]">
          Art worth finding.
          <br className="hidden sm:block" /> Pieces worth keeping.
        </h1>
        <p className="mt-5 max-w-[560px] text-[15px] leading-7 text-body sm:text-[16px]">
          Discover independent art, collect what moves you, and share your work with the world.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/explore" className="btn h-11">Explore the marketplace</Link>
          <Link href="/launch" className="btn-secondary h-11">Create a collection</Link>
        </div>

        {featured.length > 0 && (
          <div className="mt-14 grid w-full max-w-[980px] grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5">
            {featured.map((item, index) => (
              <Link
                key={item.id}
                href={"/items/view/?id=" + encodeURIComponent(item.id)}
                className="group overflow-hidden rounded-2xl border border-line bg-surface p-2 text-left transition duration-300 hover:-translate-y-1 hover:border-line-strong"
              >
                <div className="aspect-[4/5] overflow-hidden rounded-xl bg-surface-2">
                  {/* eslint-disable-next-line @next/next/no-img-element -- artwork is served from user-selected content gateways */}
                  <img src={item.image!} alt={item.name} loading={index === 0 ? "eager" : "lazy"} fetchPriority={index === 0 ? "high" : "auto"} decoding="async" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
                </div>
                <div className="flex items-center justify-between gap-2 px-2 pb-1 pt-3">
                  <p className="truncate text-[13px] font-medium text-paper">{item.name}</p>
                  <span className="flex shrink-0 items-center gap-1 text-[12px] text-body">
                    <EthIcon size={10} />{formatEth(item.priceEth!)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
