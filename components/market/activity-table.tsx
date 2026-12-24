"use client";

import Link from "next/link";
import { ArrowUpRight, Tag } from "lucide-react";
import { ethLabel, shortAddress, timeAgo } from "@/lib/market/format";
import { ActivityEvent } from "@/lib/market/types";
import { cn } from "@/lib/cn";

const KIND_LABEL: Record<ActivityEvent["kind"], string> = {
  list: "List",
  update: "Price update",
  sale: "Sale",
  mint: "Mint",
  cancel: "Cancel",
  offer: "Offer",
};

export function ActivityTable({ events, empty }: { events: ActivityEvent[]; empty: string }) {
  if (!events.length) {
    return <p className="border border-line bg-surface px-5 py-8 text-[13px] text-mute">{empty}</p>;
  }

  return (
    <div className="overflow-x-auto border border-line">
      <table className="w-full min-w-[620px] border-collapse text-left">
        <thead>
          <tr className="border-b border-line text-[10px] uppercase tracking-[.16em] text-faint">
                <th scope="col" className="px-4 py-2.5 font-normal">Event</th>
                <th scope="col" className="px-4 py-2.5 font-normal">Item</th>
                <th scope="col" className="px-4 py-2.5 font-normal">Price</th>
                <th scope="col" className="px-4 py-2.5 font-normal">From</th>
                <th scope="col" className="px-4 py-2.5 font-normal">Time</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr key={event.id} className="border-b border-line/60 last:border-0 hover:bg-paper/[.02]">
              <td className="px-4 py-3">
                <span className={cn("inline-flex items-center gap-1.5 border px-1.5 py-0.5 text-[10.5px] uppercase tracking-[.1em]", event.kind === "list" ? "border-line-strong text-paper" : "border-line text-mute")}>
                  <Tag size={10} /> {KIND_LABEL[event.kind]}
                </span>
              </td>
              <td className="px-4 py-3">
                <Link href={"/items/view/?id=" + encodeURIComponent(event.itemId)} className="focus-ring group inline-flex items-center gap-1.5 text-[12.5px] text-paper">
                  <span className="max-w-[220px] truncate">{event.collectionName}</span>
                  <span className="num text-faint">#{event.tokenId}</span>
                  <ArrowUpRight size={11} className="text-faint group-hover:text-paper" />
                </Link>
              </td>
              <td className="num px-4 py-3 text-[12.5px] text-paper">{ethLabel(event.priceEth)}</td>
              <td className="px-4 py-3 font-mono text-[11px] text-mute">{event.from ? shortAddress(event.from) : "—"}</td>
              <td className="num px-4 py-3 text-[11.5px] text-faint">{event.at === null ? "—" : timeAgo(event.at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
