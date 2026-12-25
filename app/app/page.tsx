"use client";

import Link from "next/link";
import { Compass, Users, Wallet } from "lucide-react";
import { useCatalog } from "@/lib/market/use-catalog";
import { formatEth } from "@/lib/market/format";
import { EthIcon } from "@/components/eth-icon";

export default function AppHome() {
  const { catalog } = useCatalog();
  const items = (catalog?.items ?? []).filter((item) => item.image).slice(0, 6);

  return (
    <main>
      <p className="text-[11px] uppercase tracking-[.28em] text-faint">Home</p>
      <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">Welcome back</h1>

      <div className="mt-6 flex gap-2">
        <Link href="/app/explore" className="glass flex items-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-medium text-paper">
          <Compass size={16} strokeWidth={1.6} /> Explore
        </Link>
        <Link href="/app/feed" className="glass flex items-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-medium text-paper">
          <Users size={16} strokeWidth={1.6} /> Feed
        </Link>
        <Link href="/app/wallet" className="glass flex items-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-medium text-paper">
          <Wallet size={16} strokeWidth={1.6} /> Portfolio
        </Link>
      </div>

      <section className="mt-10">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-[18px] font-semibold">New to collect</h2>
          <Link href="/app/explore" className="text-[12px] text-mute transition hover:text-paper">View all</Link>
        </div>

        {items.length ? (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {items.map((item) => (
              <Link
                key={item.id}
                href={"/items/view/?id=" + encodeURIComponent(item.id)}
                className="glass overflow-hidden rounded-2xl p-2 text-left transition hover:-translate-y-0.5"
              >
                <div className="aspect-square overflow-hidden rounded-xl bg-surface-2">
                  {/* eslint-disable-next-line @next/next/no-img-element -- artwork is served from user-selected content gateways */}
                  <img src={item.image!} alt={item.name} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                </div>
                <div className="flex items-center justify-between gap-2 px-1 pb-1 pt-2.5">
                  <p className="truncate text-[12.5px] font-medium text-paper">{item.name}</p>
                  {item.priceEth !== null ? (
                    <span className="flex shrink-0 items-center gap-1 text-[12px] text-body">
                      <EthIcon size={10} />
                      {formatEth(item.priceEth)}
                    </span>
                  ) : null}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-[13px] text-body">Nothing listed right now. Check back soon.</p>
        )}
      </section>
    </main>
  );
}
