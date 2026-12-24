"use client";

import Link from "next/link";
import { Plus, Check } from "lucide-react";
import { ethLabel, formatEth } from "@/lib/market/format";
import { MarketItem } from "@/lib/market/types";
import { cn } from "@/lib/cn";
import { EthIcon } from "@/components/eth-icon";
import { ArtworkUnavailable } from "./generative-tile";

const ACCENTS = [
  "from-neutral-400/40 via-neutral-200 to-ink",
  "from-neutral-500/35 via-neutral-100 to-ink",
  "from-neutral-300/40 via-neutral-200 to-ink",
  "from-neutral-600/25 via-neutral-100 to-ink",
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
        "group relative overflow-hidden rounded-2xl border bg-surface transition duration-300 hover:-translate-y-1 hover:border-line-strong hover:shadow-[0_16px_44px_rgba(0,0,0,.4)]",
        selected ? "border-accent ring-2 ring-accent/40" : "border-line"
      )}
    >
      {onSelect && item.priceEth !== null ? (
        <button
          type="button"
          aria-label={selected ? "Remove from sweep" : "Add to sweep"}
          aria-pressed={Boolean(selected)}
          onClick={() => onSelect(item.id)}
          className={cn(
            "focus-ring absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full border text-[12px] backdrop-blur transition",
            selected
              ? "border-accent bg-accent text-white"
              : "border-white/25 bg-black/60 text-white opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
          )}
        >
          {selected ? <Check size={14} /> : <Plus size={14} />}
        </button>
      ) : null}

      <Link href={href} className="focus-ring block rounded-2xl">
        <div className="relative aspect-square overflow-hidden bg-surface-2">
          {item.image ? (
            // Marketplace art is arbitrary user content from any gateway, so a
            // plain image element is used rather than a configured loader.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.image} alt={item.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
          ) : (
            <div className="h-full w-full">
              <ArtworkUnavailable label={item.name} />
            </div>
          )}

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 to-transparent opacity-0 transition group-hover:opacity-100" />

          {item.rarityRank !== null ? (
            <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[.1em] text-white backdrop-blur">
              Rank #{item.rarityRank}
            </span>
          ) : null}

          {item.priceEth === null ? (
            <span className="absolute bottom-3 left-3 rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-medium text-white/80 backdrop-blur">Not listed</span>
          ) : null}
        </div>

        <div className="p-3.5">
          <p className="truncate text-[12px] text-mute">{item.collectionName}</p>
          <p className="mt-0.5 truncate text-[14px] font-semibold text-paper">{item.name}</p>

          <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl bg-ink/60 px-3 py-2">
            <span className="text-[10px] uppercase tracking-[.12em] text-faint">{item.priceEth === null ? "Status" : "Price"}</span>
            <span className="flex items-center gap-1.5 text-[13px] font-semibold text-paper">
              {item.priceEth === null ? (
                <span className="text-[12px] font-medium text-mute">—</span>
              ) : (
                <>
                  <EthIcon size={11} className="text-accent-2" />
                  <span className="num">{formatEth(item.priceEth)} ETH</span>
                </>
              )}
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}

export function ItemGrid({ items, selectedIds, onSelect }: { items: MarketItem[]; selectedIds?: Set<string>; onSelect?: (id: string) => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((item) => (
        <ItemCard key={item.id} item={item} selected={selectedIds?.has(item.id)} onSelect={onSelect} />
      ))}
    </div>
  );
}

export { accentFor as itemAccentFor, ethLabel };
