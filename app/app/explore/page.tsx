"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { useCatalog } from "@/lib/market/use-catalog";
import { formatEth } from "@/lib/market/format";
import { EthIcon } from "@/components/eth-icon";

export default function AppExplore() {
  const { catalog } = useCatalog();
  const [query, setQuery] = useState("");

  const items = useMemo(() => {
    const all = (catalog?.items ?? []).filter((item) => item.image);
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter((item) => item.name.toLowerCase().includes(q));
  }, [catalog, query]);

  return (
    <main>
      <h1 className="text-3xl font-semibold sm:text-4xl">Explore artwork</h1>
      <p className="mt-3 max-w-[520px] text-sm leading-6 text-body">Artwork currently available to collect.</p>

      <div className="mt-6 flex max-w-[420px] items-center gap-2 rounded-full border border-line px-3 py-2">
        <Search size={15} className="text-mute" />
        <input
          data-bare
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search artwork"
          aria-label="Search artwork"
          className="w-full bg-transparent text-[13px] text-paper outline-none placeholder:text-mute"
        />
      </div>

      {items.length ? (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <Link
              key={item.id}
              href={"/items/view/?id=" + encodeURIComponent(item.id)}
              className="glass overflow-hidden rounded-2xl p-2 text-left transition hover:-translate-y-0.5"
            >
              <div className="aspect-square overflow-hidden rounded-xl bg-surface-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- artwork is served from user-selected content gateways */}
                <img src={item.image!} alt={item.name} loading="lazy" decoding="async" className="h-full w-full object-cover" />
              </div>
              <div className="flex items-center justify-between gap-2 px-1 pb-1 pt-2.5">
                <p className="truncate text-[12.5px] font-medium text-paper">{item.name}</p>
                {item.priceEth !== null ? (
                  <span className="flex shrink-0 items-center gap-1 text-[12px] text-body">
                    <EthIcon size={10} />
                    {formatEth(item.priceEth)}
                  </span>
                ) : null}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <p className="mt-6 text-[13px] text-body">Nothing matches that search right now.</p>
      )}
    </main>
  );
}
