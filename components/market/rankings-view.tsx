"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, Loader2 } from "lucide-react";
import { useCatalog } from "@/lib/market/use-catalog";
import { compact, formatEth } from "@/lib/market/format";
import { CollectionSummary } from "@/lib/market/types";
import { cn } from "@/lib/cn";

type SortField = "floor" | "listed" | "items" | "name";

export function RankingsView() {
  const { loading, catalog } = useCatalog();
  const [field, setField] = useState<SortField>("floor");
  const [descending, setDescending] = useState(true);

  const rows = useMemo(() => {
    const list = [...(catalog?.collections ?? [])];
    list.sort((a, b) => {
      if (field === "name") return a.name.localeCompare(b.name) * (descending ? -1 : 1);
      const pick = (row: CollectionSummary) =>
        field === "floor" ? row.floorEth ?? Number.POSITIVE_INFINITY : field === "listed" ? row.listedCount : row.itemCount ?? 0;
      return (pick(a) - pick(b)) * (descending ? -1 : 1);
    });
    return list;
  }, [catalog, field, descending]);

  if (loading) {
    return <div className="flex items-center gap-3 text-[13px] text-faint"><Loader2 size={14} className="animate-spin" /> Ranking collections…</div>;
  }

  const headers: { key: SortField; label: string; numeric?: boolean }[] = [
    { key: "name", label: "Collection" },
    { key: "floor", label: "Floor", numeric: true },
    { key: "listed", label: "Listed", numeric: true },
    { key: "items", label: "Items", numeric: true },
  ];

  return (
    <div className="overflow-x-auto border border-line">
      <table className="w-full min-w-[680px] border-collapse text-left">
        <thead>
          <tr className="border-b border-line text-[10px] uppercase tracking-[.16em] text-faint">
            <th className="px-4 py-2.5 font-normal">#</th>
            {headers.map((header) => (
              <th key={header.key} className={cn("px-4 py-2.5 font-normal", header.numeric && "text-right")}>
                <button
                  type="button"
                  onClick={() => { if (field === header.key) setDescending(!descending); else { setField(header.key); setDescending(true); } }}
                  className="focus-ring inline-flex items-center gap-1 hover:text-paper"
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
          {rows.map((row, index) => (
            <tr key={row.key} className="border-b border-line/60 last:border-0 hover:bg-paper/[.02]">
              <td className="num px-4 py-3 text-[12px] text-faint">{index + 1}</td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  {row.address ? (
                    <Link href={"/collections/view/?address=" + row.address} className="text-[13px] text-paper hover:underline">{row.name}</Link>
                  ) : (
                    <span className="text-[13px] text-paper">{row.name}</span>
                  )}
                  {row.source === "demo" ? <span className="border border-line px-1 py-0.5 text-[9px] uppercase tracking-[.1em] text-faint">demo</span> : null}
                </div>
              </td>
              <td className="num px-4 py-3 text-right text-[12.5px] text-paper">{row.floorEth === null ? "—" : formatEth(row.floorEth) + " ETH"}</td>
              <td className="num px-4 py-3 text-right text-[12.5px] text-body">{compact(row.listedCount)}</td>
              <td className="num px-4 py-3 text-right text-[12.5px] text-body">{row.itemCount === null ? "—" : compact(row.itemCount)}</td>
              <td className="px-4 py-3 text-[12px] text-mute">{row.category}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
