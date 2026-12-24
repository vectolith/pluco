"use client";

import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import { useCatalog } from "@/lib/market/use-catalog";
import { CollectionCard } from "./collection-card";

/** Registered Base collections with active listings. No traded-volume ranking is claimed until sale events are indexed. */
export function TrendingStrip() {
  const { loading, catalog } = useCatalog();
  const collections = [...(catalog?.collections ?? [])]
    .filter((collection) => collection.floorEth !== null)
    .sort((a, b) => (b.volumeEth ?? 0) - (a.volumeEth ?? 0) || b.listedCount - a.listedCount)
    .slice(0, 8);

  return (
    <section className="wrap py-14 lg:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[24px] leading-[1.1] sm:text-[30px]">Trending collections</h2>
          <p className="mt-2 text-[13px] text-mute">Collections with active listings on Base.</p>
        </div>
        <Link href="/rankings" className="focus-ring flex items-center gap-1.5 text-[13px] font-semibold text-accent-2 hover:underline">
          View all <ArrowRight size={14} />
        </Link>
      </div>

      {loading ? (
        <div className="mt-7 flex items-center gap-3 rounded-2xl border border-line bg-surface px-5 py-4 text-[13px] text-faint">
          <Loader2 size={14} className="animate-spin" /> Loading collections…
        </div>
      ) : collections.length === 0 ? (
        <p className="mt-7 rounded-2xl border border-line bg-surface px-5 py-6 text-sm text-mute">
          No registered collections with active marketplace listings are available yet.
        </p>
      ) : (
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {collections.map((collection) => (
            <CollectionCard key={collection.key} collection={collection} />
          ))}
        </div>
      )}
    </section>
  );
}
