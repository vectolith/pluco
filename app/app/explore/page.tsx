"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { useCatalog } from "@/lib/market/use-catalog";
import { formatEth } from "@/lib/market/format";
import { EthIcon } from "@/components/eth-icon";
import { TokenMarketList } from "@/components/token-market-list";

type Row = { id: string; name: string; image: string; priceEth: number | null; changePct?: number };

export default function AppExplore() {
  const { catalog } = useCatalog();
  const [query, setQuery] = useState("");

  const rows = useMemo<Row[]>(() => {
    const all = ((catalog?.items ?? []) as unknown as Row[]).filter((item) => item.image);
    const q = query.trim().toLowerCase();
    return q ? all.filter((item) => item.name.toLowerCase().includes(q)) : all;
  }, [catalog, query]);

  return (
    <main>
      <h1 className="text-3xl font-semibold sm:text-4xl">Explore</h1>

      <div className="mt-5 flex max-w-[420px] items-center gap-2 rounded-full border border-line px-3 py-2">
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

      {rows.length ? (
        <ol className="mt-5 divide-y divide-line border-y border-line">
          {rows.map((item, index) => {
            const up = (item.changePct ?? 0) >= 0;
            return (
              <li key={item.id}>
                <Link
                  href={"/items/view/?id=" + encodeURIComponent(item.id)}
                  className="flex items-center gap-3 py-2.5 transition hover:opacity-90"
                >
                  <span className="num w-6 shrink-0 text-right text-[12px] text-faint">{index + 1}</span>
                  <span className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-surface-2">
                    {/* eslint-disable-next-line @next/next/no-img-element -- artwork is served from user-selected content gateways */}
                    <img src={item.image} alt={item.name} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-paper">{item.name}</span>
                  {item.changePct !== undefined ? (
                    <span className="num shrink-0 text-[11.5px] text-mute">
                      {up ? "\u25b2" : "\u25bc"} {Math.abs(item.changePct).toFixed(1)}%
                    </span>
                  ) : null}
                  {item.priceEth !== null ? (
                    <span className="num flex w-16 shrink-0 items-center justify-end gap-1 text-[12.5px] text-body">
                      <EthIcon size={10} />
                      {formatEth(item.priceEth)}
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="mt-6 text-[13px] text-body">Nothing matches that search right now.</p>
      )}

      <div className="mt-12">
        <TokenMarketList />
      </div>
    </main>
  );
}
