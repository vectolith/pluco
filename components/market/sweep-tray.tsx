"use client";

import { formatEth, sweepTotal } from "@/lib/market/format";
import { MarketItem } from "@/lib/market/types";
import { X } from "lucide-react";

/**
 * A sweep is a set of listings bought cheapest-first. VectolithMarketplace V1
 * sells one listing per call, so this tray prices the basket and links each
 * item; it never claims a single batched transaction exists.
 */
export function SweepTray({ items, onClear, onRemove }: { items: MarketItem[]; onClear: () => void; onRemove: (id: string) => void }) {
  if (!items.length) return null;

  const prices = items.map((item) => item.priceEth).filter((p): p is number => p !== null);
  const total = sweepTotal(prices);
  const average = prices.length ? total / prices.length : 0;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-4">
      <div className="pointer-events-auto mx-auto flex max-w-[900px] flex-wrap items-center gap-4 border border-line-strong bg-ink/95 px-4 py-3 backdrop-blur-xl">
        <div className="flex -space-x-2">
          {items.slice(0, 4).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onRemove(item.id)}
              title={"Remove " + item.name}
              className="relative h-9 w-9 overflow-hidden border border-line-strong bg-surface-2"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- marketplace art comes from arbitrary gateways */}
              {item.image ? <img src={item.image} alt="" className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-[9px] text-faint">#{item.tokenId}</span>}
            </button>
          ))}
        </div>

        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-[.16em] text-faint">{items.length} selected</p>
          <p className="num text-[13px] text-paper">
            {formatEth(total)} ETH total
            <span className="ml-2 text-faint">· avg {formatEth(average)}</span>
          </p>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <p className="hidden max-w-[220px] text-[10.5px] leading-4 text-faint sm:block">
            One listing per transaction on V1. Buy from each item page.
          </p>
          <button type="button" onClick={onClear} className="focus-ring flex items-center gap-1.5 border border-line px-2.5 py-2 text-[11.5px] text-body hover:text-paper">
            <X size={12} /> Clear
          </button>
        </div>
      </div>
    </div>
  );
}
