"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import { useCatalog } from "@/lib/market/use-catalog";
import { cn } from "@/lib/cn";
import { ItemCard } from "./market/item-card";

/** Explore wall: category chips and the newest live listings. */
export function HomeShowcase() {
  const { loading, catalog, error } = useCatalog();
  const [category, setCategory] = useState("All");

  const items = useMemo(() => catalog?.items ?? [], [catalog]);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    return [
      { key: "All", count: items.length },
      ...[...counts.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([key, count]) => ({ key, count })),
    ];
  }, [items]);

  const visible = useMemo(
    () => (category === "All" ? items : items.filter((item) => item.category === category)).slice(0, 8),
    [items, category]
  );

  return (
    <section className="wrap py-14 lg:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[24px] leading-[1.1] sm:text-[30px]">Explore items</h2>
          <p className="mt-2 text-[13px] text-mute">Live listings from the marketplace contract on Base.</p>
        </div>
        <Link href="/explore" className="focus-ring flex items-center gap-1.5 text-[13px] font-semibold text-accent-2 hover:underline">
          View all items <ArrowRight size={14} />
        </Link>
      </div>

      {loading ? (
        <div className="mt-7 flex items-center gap-3 rounded-2xl border border-line bg-surface px-5 py-4 text-[13px] text-faint">
          <Loader2 size={14} className="animate-spin" /> Reading the market from Base…
        </div>
      ) : error && items.length === 0 ? (
        <p className="mt-7 rounded-2xl border border-line bg-surface px-5 py-6 text-[13px] text-gold">{error}</p>
      ) : items.length === 0 ? (
        <div className="mt-7 rounded-2xl border border-line bg-surface p-10">
          <h3 className="text-[20px]">No active listings on Base yet.</h3>
          <p className="mt-2 max-w-[460px] text-[13px] leading-6 text-mute">PLUCO only shows listings read from the deployed marketplace contract. Mint a piece or register a collection to get started.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/mint" className="btn">Mint a piece</Link>
            <Link href="/collections" className="btn-secondary">Browse collections</Link>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap gap-2">
            {categories.map((option) => (
              <button
                key={option.key}
                type="button"
                onClick={() => setCategory(option.key)}
                aria-pressed={category === option.key}
                className={cn(
                  "focus-ring flex items-center gap-1.5 rounded-full border px-4 py-2 text-[12.5px] font-medium transition",
                  category === option.key
                    ? "border-accent bg-accent text-white"
                    : "border-line bg-surface text-body hover:border-line-strong hover:text-paper"
                )}
              >
                {option.key}
                <span className="num text-[11px] opacity-70">{option.count}</span>
              </button>
            ))}
          </div>

          <div className="mt-6">
            {visible.length === 0 ? (
              <p className="rounded-2xl border border-line bg-surface px-5 py-6 text-[13px] text-mute">No listings in this category right now.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {visible.map((item) => (
                  <ItemCard key={item.id} item={item} />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
