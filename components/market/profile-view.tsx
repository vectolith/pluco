"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Activity, ArrowUpRight, Grid2X2, ListFilter, Loader2, Wallet } from "lucide-react";
import { useCatalog } from "@/lib/market/use-catalog";
import { useWallet } from "@/components/wallet-provider";
import { ItemGrid } from "./item-card";
import { ActivityTable } from "./activity-table";
import { shortAddress } from "@/lib/market/format";
import { isAddress } from "@/lib/chain-config";
import type { ActivityEvent, MarketItem } from "@/lib/market/types";
import { readMarketActivity } from "@/lib/market/activity";
import { readOwnedItems, type OwnedItemsResult } from "@/lib/market/owned";

type Tab = "collected" | "listed" | "activity";

export function ProfileView() {
  const params = useSearchParams();
  const { account } = useWallet();
  const address = (params.get("address") || account || "").trim().toLowerCase();
  const ownProfile = Boolean(account && account.toLowerCase() === address);
  const { loading: catalogLoading, catalog } = useCatalog();
  const [tab, setTab] = useState<Tab>("collected");
  const [owned, setOwned] = useState<OwnedItemsResult | null>(null);
  const [ownedLoading, setOwnedLoading] = useState(false);
  const [ownedError, setOwnedError] = useState("");
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [activityError, setActivityError] = useState("");

  const listed = useMemo(
    () => catalog ? catalog.items.filter((item) => item.seller?.toLowerCase() === address) : [],
    [catalog, address]
  );

  useEffect(() => {
    if (!isAddress(address)) return;
    let live = true;
    setOwnedLoading(true);
    setOwnedError("");
    void readOwnedItems(address).then((result) => {
      if (!live) return;
      setOwned(result);
      setOwnedError(result.error ?? "");
    }).catch((cause: unknown) => {
      if (!live) return;
      setOwnedError(cause instanceof Error ? cause.message : "Could not read collection ownership from Base.");
    }).finally(() => {
      if (live) setOwnedLoading(false);
    });
    return () => { live = false; };
  }, [address]);

  useEffect(() => {
    if (!isAddress(address)) return;
    let live = true;
    void readMarketActivity().then((page) => {
      if (!live) return;
      setEvents(page.events.filter((event) => event.from?.toLowerCase() === address || event.to?.toLowerCase() === address));
      setActivityError("");
    }).catch((cause: unknown) => {
      if (!live) return;
      setEvents([]);
      setActivityError(cause instanceof Error ? cause.message : "Recent marketplace activity is unavailable.");
    });
    return () => { live = false; };
  }, [address]);

  if (!address) {
    return (
      <div className="mx-auto max-w-[620px] py-16 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-line bg-surface"><Wallet size={21} /></div>
        <p className="eyebrow mt-5">Your PLUCO portfolio</p>
        <h1 className="mt-3 text-[28px]">Your collection starts here.</h1>
<p className="mx-auto mt-3 max-w-[430px] text-[13px] leading-6 text-mute">Connect a wallet or use your device wallet to see NFTs held by your address, current listings and marketplace activity.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Link href="/connect" className="btn">Connect wallet</Link>
              <Link href="/wallet" className="btn btn-secondary">Use device wallet</Link>
            </div>
      </div>
    );
  }

  if (!isAddress(address)) return <p role="alert" className="text-[13px] text-gold">That is not a valid wallet address.</p>;

  const collected: MarketItem[] = owned?.items ?? [];
  const activeTabItems = tab === "collected" ? collected : listed;
  const loadingItems = tab === "collected" ? ownedLoading : catalogLoading;

  return (
    <div className="pb-12">
      <section className="relative overflow-hidden border-b border-line pb-7 pt-3">
        <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-white/[.035] blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="eyebrow">{ownProfile ? "Your portfolio" : "Collector profile"}</p>
            <div className="mt-3 flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-full border border-line bg-surface-2 font-mono text-[14px]">{address.slice(2, 4).toUpperCase()}</div>
              <div>
                <h1 className="font-mono text-[18px]">{shortAddress(address)}</h1>
                <p className="mt-1 text-[11px] text-mute">Base network · Public wallet profile</p>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={"https://basescan.org/address/" + address} target="_blank" rel="noreferrer" className="btn-secondary text-[11.5px]">View on BaseScan <ArrowUpRight size={12} /></a>
            {ownProfile ? <Link href="/connect" className="btn-secondary text-[11.5px]">Wallet settings</Link> : null}
          </div>
        </div>
        <div className="relative mt-7 grid grid-cols-3 gap-2 sm:gap-3">
          {[
            { label: "Collected", value: ownedLoading ? "—" : String(collected.length) },
            { label: "Listed", value: catalogLoading ? "—" : String(listed.length) },
            { label: "Activity", value: String(events.length) },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-line bg-surface/80 px-3 py-3 sm:px-4">
              <p className="text-[10px] text-mute">{stat.label}</p>
              <p className="num mt-1 text-[21px] font-semibold tracking-tight">{stat.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 rounded-full border border-line bg-surface p-1" role="tablist" aria-label="Portfolio sections">
            {([
              ["collected", "Collected", Grid2X2],
              ["listed", "Listed", ListFilter],
              ["activity", "Activity", Activity],
            ] as const).map(([value, label, Icon]) => (
              <button key={value} type="button" role="tab" aria-selected={tab === value} onClick={() => setTab(value)}
                className={"inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[11.5px] transition " + (tab === value ? "bg-paper text-ink" : "text-mute hover:text-paper")}>
                <Icon size={13} /> {label}
              </button>
            ))}
          </div>
          {ownProfile ? <Link href="/connect" className="text-[11.5px] text-mute hover:text-paper">Manage wallet <ArrowUpRight size={12} className="inline" /></Link> : null}
        </div>

        {tab === "activity" ? (
          <div className="mt-4">
            {activityError ? <p className="mb-3 text-xs text-mute">{activityError}</p> : null}
            <ActivityTable events={events} empty="No recent onchain marketplace events involve this address." />
          </div>
        ) : (
          <div className="mt-4">
            {loadingItems ? (
              <div className="flex items-center gap-3 py-12 text-[13px] text-faint"><Loader2 size={14} className="animate-spin" /> Reading verified ownership from Base…</div>
            ) : activeTabItems.length ? (
              <ItemGrid items={activeTabItems} />
            ) : (
              <div className="rounded-2xl border border-line bg-surface px-5 py-12 text-center">
                <p className="text-[14px] font-medium">{tab === "collected" ? "No collected NFTs found" : "No active listings"}</p>
                <p className="mt-2 text-[12px] text-mute">{tab === "collected" ? "PLUCO checks registered collections on Base for tokens currently owned by this address." : "NFTs you list for sale on PLUCO will appear here."}</p>
                <Link href="/explore" className="btn-secondary mt-5">Explore NFTs</Link>
              </div>
            )}
            {tab === "collected" && owned?.partial ? <p className="mt-3 text-[11px] leading-5 text-mute">Some registered collections exceed the current direct-scan limit. This view may not include every token in those collections.</p> : null}
            {tab === "collected" && owned?.unsupportedCollections ? <p className="mt-2 text-[11px] leading-5 text-mute">{owned.unsupportedCollections} registered collection(s) do not expose a supported minted-supply counter and could not be enumerated.</p> : null}
            {ownedError ? <p role="alert" className="mt-3 text-[11px] text-gold">{ownedError}</p> : null}
          </div>
        )}
      </section>
    </div>
  );
}
