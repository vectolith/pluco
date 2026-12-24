"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, Loader2 } from "lucide-react";
import { useCatalog } from "@/lib/market/use-catalog";
import { compact, formatEth } from "@/lib/market/format";
import { CollectionSummary } from "@/lib/market/types";
import { cn } from "@/lib/cn";
import { EthIcon } from "@/components/eth-icon";

type SortField = "floor" | "change" | "volume" | "topOffer" | "listed" | "items" | "owners" | "name";

function numeric(row: CollectionSummary, field: SortField): number {
  switch (field) {
    case "floor":
      return row.floorEth ?? Number.NEGATIVE_INFINITY;
    case "change":
      return row.floorChange7d ?? Number.NEGATIVE_INFINITY;
    case "volume":
      return row.volumeEth ?? Number.NEGATIVE_INFINITY;
    case "topOffer":
      return row.topOfferEth ?? Number.NEGATIVE_INFINITY;
    case "listed":
      return row.listedCount;
    case "items":
      return row.itemCount ?? 0;
    case "owners":
      return row.ownerCount ?? Number.NEGATIVE_INFINITY;
    default:
      return 0;
  }
}

const AVATARS = [
  "linear-gradient(135deg,#2081e2,#7b61ff)",
  "linear-gradient(135deg,#7b61ff,#e879f9)",
  "linear-gradient(135deg,#12b3a8,#22d3ee)",
  "linear-gradient(135deg,#e2b167,#ef4444)",
];

function avatarFor(key: string): string {
  let h = 0;
  for (let i = 0; i < key.length; i += 1) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return AVATARS[h % AVATARS.length];
}

export function RankingsView() {
  const { loading, catalog } = useCatalog();
  const [field, setField] = useState<SortField>("floor");
  const [descending, setDescending] = useState(true);

  const rows = useMemo(() => {
    const list = [...(catalog?.collections ?? [])];
    list.sort((a, b) => {
      if (field === "name") return a.name.localeCompare(b.name) * (descending ? -1 : 1);
      const diff = numeric(a, field) - numeric(b, field);
      return (diff === 0 ? a.name.localeCompare(b.name) : diff) * (descending ? -1 : 1);
    });
    return list;
  }, [catalog, field, descending]);

  if (loading) {
    return <div className="flex items-center gap-3 text-[13px] text-faint"><Loader2 size={14} className="animate-spin" /> Ranking collections…</div>;
  }

  if (!rows.length) return <p className="rounded-2xl border border-line bg-surface px-5 py-8 text-sm text-mute">No registered collections are available from the Base registry yet. Rankings will appear when real collection and listing data exists.</p>;

  const headers: { key: SortField; label: string; numeric?: boolean }[] = [
    { key: "name", label: "Collection" },
    { key: "floor", label: "Floor", numeric: true },
    { key: "change", label: "7d change", numeric: true },
    { key: "volume", label: "Volume", numeric: true },
    { key: "topOffer", label: "Top offer", numeric: true },
    { key: "listed", label: "Listed", numeric: true },
    { key: "items", label: "Items", numeric: true },
    { key: "owners", label: "Owners", numeric: true },
  ];

  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
      <table className="w-full min-w-[980px] border-collapse text-left">
        <thead>
          <tr className="border-b border-line text-[11px] text-faint">
            <th className="px-5 py-3.5 font-medium">#</th>
            {headers.map((header) => (
              <th key={header.key} className={cn("px-4 py-3.5 font-medium", header.numeric && "text-right")}>
                <button
                  type="button"
                  onClick={() => { if (field === header.key) setDescending(!descending); else { setField(header.key); setDescending(true); } }}
                  className={cn("focus-ring inline-flex items-center gap-1 transition hover:text-paper", field === header.key && "text-paper")}
                >
                  {header.label}
                  {field === header.key ? (descending ? <ArrowDown size={10} /> : <ArrowUp size={10} />) : null}
                </button>
              </th>
            ))}
            <th className="px-5 py-3.5 font-medium">Category</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => {
            const change = row.floorChange7d;
            return (
              <tr key={row.key} className="border-b border-line/60 transition last:border-0 hover:bg-paper/[.03]">
                <td className="num px-5 py-3 text-[12px] text-faint">{index + 1}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[13px] font-semibold text-white" style={{ backgroundImage: avatarFor(row.key) }}>
                      {row.name.slice(0, 1).toUpperCase()}
                    </span>
                    {row.address ? (
                      <Link href={"/collections/view/?address=" + row.address} className="text-[13px] font-semibold text-paper hover:text-accent-2">{row.name}</Link>
                    ) : (
                      <Link href={"/collections/" + row.key} className="text-[13px] font-semibold text-paper hover:text-accent-2">{row.name}</Link>
                    )}
                    {row.source === "demo" ? <span className="rounded-full border border-line px-2 py-0.5 text-[9px] uppercase tracking-[.1em] text-faint">demo</span> : null}
                  </div>
                </td>
                <td className="num px-4 py-3 text-right text-[12.5px] font-medium text-paper">
                  {row.floorEth === null ? <span className="text-faint">—</span> : (
                    <span className="inline-flex items-center gap-1.5"><EthIcon size={9} className="text-accent-2" />{formatEth(row.floorEth)}</span>
                  )}
                </td>
                <td className={cn("num px-4 py-3 text-right text-[12.5px] font-medium", change == null ? "text-faint" : change >= 0 ? "text-emerald-400" : "text-red-400")}>
                  {change == null ? "—" : (change >= 0 ? "▲ " : "▼ ") + Math.abs(change).toFixed(1) + "%"}
                </td>
                <td className="num px-4 py-3 text-right text-[12.5px] text-body">{row.volumeEth == null ? "—" : formatEth(row.volumeEth)}</td>
                <td className="num px-4 py-3 text-right text-[12.5px] text-body">{row.topOfferEth == null ? "—" : formatEth(row.topOfferEth)}</td>
                <td className="num px-4 py-3 text-right text-[12.5px] text-body">{compact(row.listedCount)}</td>
                <td className="num px-4 py-3 text-right text-[12.5px] text-body">{row.itemCount === null ? "—" : compact(row.itemCount)}</td>
                <td className="num px-4 py-3 text-right text-[12.5px] text-body">{row.ownerCount == null ? "—" : compact(row.ownerCount)}</td>
                <td className="px-5 py-3 text-[12px] text-mute">{row.category}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
