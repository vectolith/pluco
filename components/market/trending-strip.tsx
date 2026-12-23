"use client";

import Link from "next/link";
import { Loader2 } from "lucide-react";
import { useCatalog } from "@/lib/market/use-catalog";
import { CollectionCard } from "./collection-card";

/** Homepage rail: collections ranked by traded volume, the way OpenSea opens on Trending. */
export function TrendingStrip() {
  const { loading, catalog } = useCatalog();
  const collections = [...(catalog?.collections ?? [])]
    .filter((collection) => collection.floorEth !== null)
    .sort((a, b) => (b.volumeEth ?? 0) - (a.volumeEth ?? 0) || b.listedCount - a.listedCount)
    .slice(0, 6);

  return (
    <section className="wrap py-16 lg:py-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Trending</p>
          <h2 className="mt-3 text-[28px] leading-[1.1] sm:text-[34px]">Active collections.</h2>
        </div>
        <div className="flex gap-4 text-[12.5px]">
          <Link href="/explore" className="link-underline text-body hover:text-paper">Explore all items</Link>
          <Link href="/rankings" className="link-underline text-body hover:text-paper">See rankings</Link>
        </div>
      </div>

      {loading ? (
        <div className="mt-8 flex items-center gap-3 border border-line bg-surface px-5 py-4 text-[13px] text-faint">
          <Loader2 size={14} className="animate-spin" /> Loading collections…
        </div>
      ) : (
        {collections.length === 0 ? (
          <p className="mt-8 border border-line bg-surface px-5 py-6 text-sm text-mute">No registered collections with active marketplace listings are available yet.</p>
        ) : (
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {collections.map((collection) => (
              <CollectionCard key={collection.key} collection={collection} />
            ))}
          </div>
        )}
      )}
    </section>
  );
}
