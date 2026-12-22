"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CollectionSummary } from "@/lib/market/types";
import { compact, formatEth, percent } from "@/lib/market/format";
import { cn } from "@/lib/cn";
import { PriceSpark } from "./price-chart";

const ACCENTS = [
  "from-white/[.16] via-[#131313] to-ink",
  "from-white/[.10] via-[#111] to-white/[.06]",
  "from-white/[.22] via-[#161616] to-ink",
  "from-white/[.14] via-white/[.06] to-ink",
];

function accentFor(key: string): string {
  let h = 0;
  for (let i = 0; i < key.length; i += 1) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return ACCENTS[h % ACCENTS.length];
}

export function ChangeBadge({ value }: { value: number | null | undefined }) {
  if (value === null || value === undefined) return <span className="num text-[11.5px] text-faint">—</span>;
  const up = value >= 0;
  return (
    <span className={cn("num text-[11.5px]", up ? "text-emerald-400" : "text-red-400")}>
      {up ? "▲ " : "▼ "}
      {percent(Math.abs(value))}
    </span>
  );
}

export function CollectionCard({ collection }: { collection: CollectionSummary }) {
  const href = collection.address
    ? "/collections/view/?address=" + collection.address
    : "/explore/?q=" + encodeURIComponent(collection.name);

  return (
    <Link
      href={href}
      className="group block overflow-hidden border border-line bg-surface transition hover:-translate-y-0.5 hover:border-line-strong"
    >
      <div className={cn("relative h-[72px] bg-gradient-to-br", accentFor(collection.key))} />
      <div className="px-3 pb-3">
        <div className="-mt-6 flex items-end justify-between">
          <div className="grid h-12 w-12 place-items-center border border-line-strong bg-ink text-[15px] uppercase text-paper">
            {collection.name.slice(0, 1)}
          </div>
          {collection.priceHistory ? <PriceSpark points={collection.priceHistory} width={72} height={28} /> : null}
        </div>
        <p className="mt-2 truncate text-[13px] font-medium text-paper">{collection.name}</p>
        <p className="truncate text-[11px] text-faint">{collection.category}</p>
        <div className="mt-2 grid grid-cols-3 gap-1 border-t border-line pt-2">
          <div>
            <p className="text-[9px] uppercase tracking-[.14em] text-faint">Floor</p>
            <p className="num text-[11.5px] text-paper">{collection.floorEth === null ? "—" : formatEth(collection.floorEth) + " ETH"}</p>
          </div>
          <div>
            <p className="text-[9px] uppercase tracking-[.14em] text-faint">7d</p>
            <ChangeBadge value={collection.floorChange7d} />
          </div>
          <div>
            <p className="text-[9px] uppercase tracking-[.14em] text-faint">Vol</p>
            <p className="num text-[11.5px] text-paper">{collection.volumeEth == null ? "—" : compact(collection.volumeEth) + " ETH"}</p>
          </div>
        </div>
      </div>
      <span className="sr-only"><ArrowUpRight size={12} /></span>
    </Link>
  );
}
