"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ethLabel, formatEth } from "@/lib/market/format";
import { MarketItem } from "@/lib/market/types";
import { cn } from "@/lib/cn";

const ACCENTS = [
  "from-white/[.16] via-[#131313] to-ink",
  "from-white/[.10] via-[#111] to-white/[.06]",
  "from-white/[.22] via-[#161616] to-ink",
  "from-white/[.14] via-white/[.06] to-ink",
];

function accentFor(item: MarketItem): string {
  let h = 0;
  for (let i = 0; i < item.collectionKey.length; i += 1) h = (h * 31 + item.collectionKey.charCodeAt(i)) >>> 0;
  return ACCENTS[h % ACCENTS.length];
}

export function ItemCard({ item, selected, onSelect }: { item: MarketItem; selected?: boolean; onSelect?: (id: string) => void }) {
  const href = "/items/view/?id=" + encodeURIComponent(item.id);

  return (
    <article
      className={cn(
        "group relative border bg-surface transition duration-300 hover:-translate-y-0.5 hover:border-line-strong",
        selected ? "border-paper/60" : "border-line"
      )}
    >
      {onSelect && item.priceEth !== null ? (
        <button
          type="button"
          aria-label={selected ? "Remove from sweep" : "Add to sweep"}
          aria-pressed={Boolean(selected)}
          onClick={() => onSelect(item.id)}
          className={cn(
            "focus-ring absolute right-2 top-2 z-10 grid h-7 w-7 place-items-center border text-[11px]",
            selected ? "border-paper bg-paper text-ink" : "border-line-strong bg-ink/70 text-paper opacity-0 backdrop-blur group-hover:opacity-100 focus-visible:opacity-100"
          )}
        >
          {selected ? "✓" : "+"}
        </button>
      ) : null}

      <Link href={href} className="focus-ring block">
        <div className="relative aspect-square overflow-hidden border-b border-line bg-[#101010]">
          {item.image ? (
            // Marketplace art is arbitrary user content from any gateway, so a
            // plain image element is used rather than a configured loader.
                // eslint-disable-next-line @next/next/no-img-element
            <img src={item.image} alt={item.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
          ) : (
            <div className={cn("h-full w-full bg-gradient-to-br", accentFor(item))}>
              <div className="grid h-full place-items-center px-4 text-center">
                <span className="text-[10px] uppercase tracking-[.28em] text-paper/60">{item.category}</span>
              </div>
            </div>
          )}
          {item.rarityRank !== null ? (
            <span className="absolute left-2 top-2 border border-line-strong bg-ink/80 px-1.5 py-0.5 text-[10px] uppercase tracking-[.12em] text-paper backdrop-blur">
              Rank {item.rarityRank}
            </span>
          ) : null}
        </div>
        <div className="p-3">
          <p className="truncate text-[11px] text-faint">{item.collectionName}</p>
          <p className="mt-0.5 truncate text-[13px] font-medium text-paper">{item.name}</p>
          <div className="mt-2 flex items-end justify-between gap-2">
            <div>
              <p className="text-[10px] uppercase tracking-[.14em] text-faint">{item.priceEth === null ? "Not listed" : "Price"}</p>
              <p className="num text-[13px] text-paper">{item.priceEth === null ? "—" : formatEth(item.priceEth) + " ETH"}</p>
            </div>
            <ArrowUpRight size={14} className="mb-0.5 text-faint transition group-hover:text-paper" />
          </div>
        </div>
      </Link>
    </article>
  );
}

export function ItemGrid({ items, selectedIds, onSelect }: { items: MarketItem[]; selectedIds?: Set<string>; onSelect?: (id: string) => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((item) => (
        <ItemCard key={item.id} item={item} selected={selectedIds?.has(item.id)} onSelect={onSelect} />
      ))}
    </div>
  );
}

export { ethLabel };
