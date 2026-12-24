"use client";

import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { CollectionSummary } from "@/lib/market/types";
import { compact, formatEth } from "@/lib/market/format";
import { cn } from "@/lib/cn";
import { EthIcon } from "@/components/eth-icon";
import { PriceSpark } from "./price-chart";

const ACCENTS = [
  "linear-gradient(135deg,#2081e2 0%,#4a9dff 55%,#7b61ff 100%)",
  "linear-gradient(135deg,#7b61ff 0%,#9b6bff 55%,#e879f9 100%)",
  "linear-gradient(135deg,#12b3a8 0%,#22d3ee 55%,#2081e2 100%)",
  "linear-gradient(135deg,#e2b167 0%,#f97316 55%,#ef4444 100%)",
];

function accentFor(key: string): string {
  let h = 0;
  for (let i = 0; i < key.length; i += 1) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return ACCENTS[h % ACCENTS.length];
}

export function ChangeBadge({ value }: { value: number | null | undefined }) {
  if (value === null || value === undefined) return <span className="num text-[12px] text-faint">—</span>;
  const up = value >= 0;
  return (
    <span className={cn("num text-[12px] font-medium", up ? "text-emerald-400" : "text-red-400")}>
      {up ? "▲ " : "▼ "}
      {Math.abs(value).toFixed(1)}%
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
      className="group block overflow-hidden rounded-2xl border border-line bg-surface transition duration-300 hover:-translate-y-1 hover:border-line-strong hover:shadow-[0_16px_44px_rgba(0,0,0,.4)]"
    >
      <div className="relative h-24 opacity-85 transition group-hover:opacity-100" style={{ backgroundImage: accentFor(collection.key) }}>
        <div className="grid-noise absolute inset-0" />
      </div>

      <div className="relative px-4 pb-4">
        <div className="-mt-8 flex items-end justify-between">
          <div className="relative z-10 grid h-16 w-16 place-items-center overflow-hidden rounded-2xl border-2 border-surface bg-ink text-[20px] font-semibold uppercase text-paper shadow-lg">
            {collection.name.slice(0, 1)}
          </div>
          {collection.priceHistory ? <PriceSpark points={collection.priceHistory} width={72} height={28} /> : null}
        </div>

        <p className="mt-3 flex items-center gap-1 truncate text-[14px] font-semibold text-paper">
          <span className="truncate">{collection.name}</span>
          <BadgeCheck size={14} className="shrink-0 text-accent-2" />
        </p>
        <p className="truncate text-[11.5px] text-mute">{collection.category}</p>

        <div className="mt-3 grid grid-cols-3 gap-1 border-t border-line pt-3">
          <div>
            <p className="text-[10px] text-faint">Floor</p>
            <p className="num mt-0.5 flex items-center gap-1 text-[12px] font-medium text-paper">
              {collection.floorEth === null ? "—" : <><EthIcon size={9} className="text-accent-2" />{formatEth(collection.floorEth)}</>}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-faint">7d</p>
            <div className="mt-0.5"><ChangeBadge value={collection.floorChange7d} /></div>
          </div>
          <div>
            <p className="text-[10px] text-faint">Volume</p>
            <p className="num mt-0.5 text-[12px] font-medium text-paper">{collection.volumeEth == null ? "—" : compact(collection.volumeEth)}</p>
          </div>
        </div>
      </div>
    </Link>
  );
}
