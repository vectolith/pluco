"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, Loader2 } from "lucide-react";
import { useCatalog } from "@/lib/market/use-catalog";
import { compact, formatEth } from "@/lib/market/format";
import { CollectionSummary } from "@/lib/market/types";
import { cn } from "@/lib/cn";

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

  if (!rows.length) return <p className="border border-line bg-surface px-5 py-8 text-sm text-mute">No registered collections are available from the Base registry yet. Rankings will appear when real collection and listing data exists.</p>;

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
    <div className="overflow-x-auto border border-line">
      <table className="w-full min-w-[980px] border-collapse text-left">
        <thead>
          <tr className="border-b border-line text-[10px] uppercase tracking-[.16em] text-faint">
            <th className="px-4 py-2.5 font-normal">#</th>
            {headers.map((header) => (
              <th key={header.key} className={cn("px-4 py-2.5 font-normal", header.numeric && "text-right")}>
                <button
                  type="button"
                  onClick={() => { if (field === header.key) setDescending(!descending); else { setField(header.key); setDescending(true); } }}
                  className={cn("focus-ring inline-flex items-center gap-1 hover:text-paper", field === header.key && "text-paper")}
                >
                  {header.label}
                  {field === header.key ? (descending ? <ArrowDown size={10} /> : <ArrowUp size={10} />) : null}
                </button>
              </th>
            ))}
            <th className="px-4 py-2.5 font-normal">Category</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => {
            const change = row.floorChange7d;
            return (
              <tr key={row.key} className="border-b border-line/60 last:border-0 hover:bg-paper/[.02]">
                <td className="num px-4 py-3 text-[12px] text-faint">{index + 1}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    {row.address ? (
                      <Link href={"/collections/view/?address=" + row.address} className="text-[13px] text-paper hover:underline">{row.name}</Link>
                    ) : (
                      <Link href={"/collections/" + row.key} className="text-[13px] text-paper hover:underline">{row.name}</Link>
                    )}
                    {row.source === "demo" ? <span className="border border-line px-1 py-0.5 text-[9px] uppercase tracking-[.1em] text-faint">demo</span> : null}
                  </div>
                </td>
                <td className="num px-4 py-3 text-right text-[12.5px] text-paper">{row.floorEth === null ? "—" : formatEth(row.floorEth) + " ETH"}</td>
                <td className={cn("num px-4 py-3 text-right text-[12.5px]", change == null ? "text-faint" : change >= 0 ? "text-emerald-400" : "text-red-400")}>
                  {change == null ? "—" : (change >= 0 ? "▲ " : "▼ ") + Math.abs(change).toFixed(1) + "%"}
                </td>
                <td className="num px-4 py-3 text-right text-[12.5px] text-body">{row.volumeEth == null ? "—" : formatEth(row.volumeEth) + " ETH"}</td>
                <td className="num px-4 py-3 text-right text-[12.5px] text-body">{row.topOfferEth == null ? "—" : formatEth(row.topOfferEth) + " ETH"}</td>
                <td className="num px-4 py-3 text-right text-[12.5px] text-body">{compact(row.listedCount)}</td>
                <td className="num px-4 py-3 text-right text-[12.5px] text-body">{row.itemCount === null ? "—" : compact(row.itemCount)}</td>
                <td className="num px-4 py-3 text-right text-[12.5px] text-body">{row.ownerCount == null ? "—" : compact(row.ownerCount)}</td>
                <td className="px-4 py-3 text-[12px] text-mute">{row.category}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
