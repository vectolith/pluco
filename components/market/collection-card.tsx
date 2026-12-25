"use client";

import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { CollectionSummary } from "@/lib/market/types";
import { compact, formatEth } from "@/lib/market/format";
import { cn } from "@/lib/cn";
import { EthIcon } from "@/components/eth-icon";
import { PriceSpark } from "./price-chart";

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

/** One collection as a list row: cover, name and floor on the left; volume and change on the right. */
export function CollectionCard({ collection }: { collection: CollectionSummary }) {
  const href = collection.address
    ? "/collections/view/?address=" + collection.address
    : "/explore/?q=" + encodeURIComponent(collection.name);

  return (
    <Link
      href={href}
      className="market-card group flex items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2.5 transition duration-200 hover:border-line-strong"
    >
      <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-ink text-[15px] font-semibold uppercase text-paper">
        {collection.name.slice(0, 1)}
      </div>

      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1 text-[14px] font-semibold text-paper">
          <span className="truncate">{collection.name}</span>
          <BadgeCheck size={13} className="shrink-0 text-accent-2" />
        </p>
        <p className="num truncate text-[12px] text-mute">
          {collection.floorEth === null ? "—" : <><EthIcon size={9} className="mr-1 inline text-accent-2" />{formatEth(collection.floorEth)} ETH</>}
        </p>
      </div>

      {collection.priceHistory ? (
        <div className="hidden shrink-0 sm:block">
          <PriceSpark points={collection.priceHistory} width={64} height={24} />
        </div>
      ) : null}

      <div className="shrink-0 text-right">
        <p className="num text-[13px] font-medium text-paper">
          {collection.volumeEth == null ? "—" : compact(collection.volumeEth)}
        </p>
        <ChangeBadge value={collection.floorChange7d} />
      </div>
    </Link>
  );
}
