"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Activity, ArrowUpRight, Brush, Check, Compass, Copy, ExternalLink, Grid2X2, HandCoins, Heart, Landmark, Loader2, PackageOpen, Palette, RefreshCw, Settings, Smartphone, Tag, TriangleAlert, Wallet } from "lucide-react";
import { EmptyState } from "@/components/ui/market-icons";
import { useCatalog } from "@/lib/market/use-catalog";
import { useWallet } from "@/components/account/wallet-provider";
import { ItemGrid } from "@/components/market/item-card";
import { ActivityTable } from "@/components/market/activity-table";
import { compact, formatEth, shortAddress } from "@/lib/market/format";
import { isAddress } from "@/lib/chain-config";
import type { ActivityEvent, MarketItem } from "@/lib/market/types";
import { readMarketActivity } from "@/lib/market/activity";
import { mergeOwnedWithListings, readOwnedItems, type OwnedItemsResult } from "@/lib/market/owned";
import { GatewayImg } from "@/components/ui/gateway-img";
import { useWatchlist } from "@/lib/watchlist";
import { loadOffers, asMarketOffer } from "@/lib/market/offers";
import { formatPaymentAmount } from "@/lib/contracts";
import { readCollectionOffers } from "@/lib/market/collection-chain";
import { loadChainConfig } from "@/lib/chain-config";
import { catalogCountDisplay, profileOffers, splitFavorites } from "@/lib/market/structure-core";
import type { Offer } from "@/lib/market/types";

type Tab = "collected" | "listed" | "created" | "favorited" | "offers" | "activity";

type Shelf = {
  key: string;
  name: string;
  address: string | null;
  cover: string | null;
  count: number;
  floorEth: number | null;
  listedCount: number;
  itemCount: number | null;
};

export function ProfileView() {
  const params = useSearchParams();
  const { account } = useWallet();
  const address = (params.get("address") || account || "").trim().toLowerCase();
  const ownProfile = Boolean(account && account.toLowerCase() === address);
  const { loading: catalogLoading, catalog, error: catalogError } = useCatalog();
  const [tab, setTab] = useState<Tab>("collected");
  const [owned, setOwned] = useState<OwnedItemsResult | null>(null);
  const [ownedLoading, setOwnedLoading] = useState(false);
  const [ownedError, setOwnedError] = useState("");
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [activityError, setActivityError] = useState("");
  const [activityLoading, setActivityLoading] = useState(false);
  const [activityNonce, setActivityNonce] = useState(0);
  const [addressCopied, setAddressCopied] = useState(false);
  const watchlist = useWatchlist();
  const [chainOffers, setChainOffers] = useState<Offer[] | null | undefined>(undefined);
  const [offersError, setOffersError] = useState("");
  const [offersNonce, setOffersNonce] = useState(0);

  const listed = useMemo(
    () => catalog ? catalog.items.filter((item) => item.seller?.toLowerCase() === address) : [],
    [catalog, address]
  );

  const shelves = useMemo<Shelf[]>(() => {
    const byKey = new Map<string, Shelf>();
    const add = (item: MarketItem, owned: boolean) => {
      const shelf = byKey.get(item.collectionKey) ?? {
        key: item.collectionKey,
        name: item.collectionName,
        address: item.collectionKey,
        cover: null,
        count: 0,
        floorEth: null,
        listedCount: 0,
        itemCount: null,
      };
      if (owned) shelf.count += 1;
      if (!shelf.cover && item.image) shelf.cover = item.image;
      byKey.set(item.collectionKey, shelf);
    };
    for (const item of owned?.items ?? []) add(item, true);
    for (const item of listed) {
      add(item, false);
      // Shelf "listed" is this owner's listed count, not the whole collection's.
      const shelf = byKey.get(item.collectionKey);
      if (shelf) shelf.listedCount += 1;
    }
    for (const shelf of byKey.values()) {
      const summary = catalog?.collections.find((row) => row.key === shelf.key);
      if (summary) {
        shelf.floorEth = summary.floorEth;
        shelf.itemCount = summary.itemCount;
        shelf.name = summary.name;
      }
    }
    return [...byKey.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [owned, listed, catalog]);

  const created = useMemo(
    () => (catalog?.collections ?? []).filter((row) => row.artist?.toLowerCase() === address),
    [catalog, address]
  );

  // Favorited is this browser's watchlist, so it only exists on your own
  // profile; another address's favorites are not public data and are
  // never guessed.
  const favorites = useMemo(() => splitFavorites(watchlist.ids), [watchlist.ids]);
  const favoritedItems = useMemo(
    () => (catalog?.items ?? []).filter((item) => favorites.itemIds.some((id) => id.toLowerCase() === item.id.toLowerCase())),
    [catalog, favorites]
  );
  const favoritedUnresolved = useMemo(
    () => favorites.itemIds.filter((id) => !(catalog?.items ?? []).some((item) => item.id.toLowerCase() === id.toLowerCase())),
    [catalog, favorites]
  );
  const favoritedCollections = useMemo(
    () => favorites.collectionAddresses.map((collectionAddress) => ({
      address: collectionAddress,
      summary: (catalog?.collections ?? []).find((row) => row.key.toLowerCase() === collectionAddress) ?? null,
    })),
    [catalog, favorites]
  );

  const localOffers = useMemo<Offer[]>(() => {
    // offersNonce is the retry signal: re-read browser-local offers too.
    void offersNonce;
    if (typeof window === "undefined") return [];
    return loadOffers(window.localStorage).map(asMarketOffer);
  }, [offersNonce]);
  const profileOfferRows = useMemo(
    () => profileOffers(
      [...(chainOffers ?? []), ...localOffers],
      address,
      (owned?.items ?? []).map((item) => item.id),
      created.map((row) => row.key)
    ),
    [chainOffers, localOffers, address, owned, created]
  );

  useEffect(() => {
    // Address changed: clear the previous profile's data before reading anew.
    queueMicrotask(() => {
      setOwned(null);
      setOwnedError("");
      setEvents([]);
      setActivityError("");
    });
    if (!isAddress(address)) return;
    let live = true;
    queueMicrotask(() => {
      if (!live) return;
      setOwnedLoading(true);
      setOwnedError("");
    });
    void readOwnedItems(address).then((result) => {
      if (!live) return;
      setOwned(result);
      setOwnedError(result.error ?? "");
    }).catch((cause: unknown) => {
      if (!live) return;
      setOwnedError(cause instanceof Error ? cause.message : "Could not read collection ownership right now.");
    }).finally(() => {
      if (live) setOwnedLoading(false);
    });
    return () => { live = false; };
  }, [address]);

  useEffect(() => {
    if (!isAddress(address)) return;
    let live = true;
    queueMicrotask(() => { if (live) setActivityLoading(true); });
    void readMarketActivity().then((page) => {
      if (!live) return;
      setEvents(page.events.filter((event) => event.from?.toLowerCase() === address || event.to?.toLowerCase() === address));
      setActivityError("");
    }).catch((cause: unknown) => {
      if (!live) return;
      setActivityError(cause instanceof Error ? cause.message : "Recent marketplace activity is unavailable.");
    }).finally(() => {
      if (live) setActivityLoading(false);
    });
    return () => { live = false; };
  }, [address, activityNonce]);

  useEffect(() => {
    if (tab !== "offers" || !isAddress(address) || !owned) return;
    let live = true;
    void (async () => {
      try {
        const config = await loadChainConfig();
        if (config.marketplaceOffersEnabled !== true) {
          if (live) { setChainOffers(null); setOffersError(""); }
          return;
        }
        const byCollection = new Map<string, { name: string; tokenIds: number[] }>();
        for (const item of owned.items) {
          const row = byCollection.get(item.collectionKey) ?? { name: item.collectionName, tokenIds: [] };
          row.tokenIds.push(item.tokenId);
          byCollection.set(item.collectionKey, row);
        }
        const rows = await Promise.all(
          [...byCollection.entries()].map(([collectionKey, row]) =>
            readCollectionOffers(collectionKey, row.name, row.tokenIds)
          )
        );
        if (live) {
          setChainOffers(rows.flatMap((row) => row ?? []));
          setOffersError("");
        }
      } catch (cause: unknown) {
        if (live) {
          setChainOffers([]);
          setOffersError(cause instanceof Error ? cause.message : "Onchain offers could not be read.");
        }
      }
    })();
    return () => { live = false; };
  }, [tab, address, owned, offersNonce]);

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
      setAddressCopied(true);
      window.setTimeout(() => setAddressCopied(false), 2000);
    } catch {
      setAddressCopied(false);
    }
  }

  if (!address) {
    return (
      <div className="mx-auto max-w-[620px] py-16 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-line bg-surface"><Wallet size={18} aria-hidden="true" /></div>
        <p className="eyebrow mt-5">Your PLUCO portfolio</p>
        <h1 className="mt-3 text-[24px]">Your collection starts here.</h1>
<p className="mx-auto mt-3 max-w-[430px] text-[13px] leading-6 text-mute">Continue with email or connect a wallet to see NFTs held by your address, current listings and marketplace activity.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Link href="/connect" className="btn"><Wallet size={14} aria-hidden="true" />Connect wallet</Link>
              <Link href="/wallet" className="btn btn-secondary"><Smartphone size={14} aria-hidden="true" />Legacy device wallet</Link>
            </div>
      </div>
    );
  }

  if (!isAddress(address)) return <p role="alert" className="flex items-center gap-2 text-[13px] text-gold"><TriangleAlert size={16} aria-hidden="true" />That is not a valid wallet address.</p>;

  const collected: MarketItem[] = mergeOwnedWithListings(owned?.items ?? [], listed);
  const unlistedOwned = collected.filter((item) => item.listingId === null && item.priceEth === null);
  const activeTabItems = tab === "collected" ? collected : listed;
  const loadingItems = tab === "collected" ? ownedLoading : catalogLoading;

  return (
    <div className="pb-4">
      <section className="relative overflow-hidden border-b border-line pb-5 pt-2">
        <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-white/[.035] blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="eyebrow">{ownProfile ? "Your portfolio" : "Collector profile"}</p>
            <div className="mt-3 flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-full border border-line bg-surface-2 font-mono text-[14px]">{address.slice(2, 4).toUpperCase()}</div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-mono text-[16px]">{shortAddress(address)}</h1>
                  <button type="button" onClick={() => void copyAddress()} aria-label="Copy wallet address" className="focus-ring inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line px-3 text-[11px] text-mute transition hover:border-line-strong hover:text-paper">
                    {addressCopied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                    {addressCopied ? "Copied" : "Copy"}
                  </button>
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-[11px] text-mute"><Landmark size={14} aria-hidden="true" />Public wallet profile · Marketplace on Base</p>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={"https://basescan.org/address/" + address} target="_blank" rel="noreferrer" className="btn-secondary text-[11.5px]">View on explorer <ExternalLink size={14} aria-hidden="true" /></a>
            {ownProfile ? <Link href="/connect#account-settings" className="btn-secondary text-[11.5px]"><Settings size={14} aria-hidden="true" />Account settings</Link> : null}
            {ownProfile ? <Link href="/connect#profile-info" className="btn-secondary text-[11.5px]"><Settings size={14} aria-hidden="true" />Update profile info</Link> : null}
            {ownProfile ? <Link href="/studio" className="btn-secondary text-[11.5px]"><Brush size={14} aria-hidden="true" />Creator Studio</Link> : null}
          </div>
        </div>
        <div className="relative mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
          {[
            { label: "Collected", value: ownedLoading ? "—" : ownedError && !owned ? "—" : String(collected.length), hint: ownedError && !owned ? "couldn't load ownership" : owned?.partial ? "some tokens may be missing" : "", icon: Grid2X2, retry: null },
            { label: "Listed", value: catalogCountDisplay({ loading: catalogLoading, sourceFailed: Boolean(catalog?.listingsError ?? catalogError), hasUsableData: Boolean(catalog?.items.length), count: listed.length, scanBoundHit: catalog?.listingsScanBoundHit || catalog?.listingsPartial }), hint: (catalog?.listingsError ?? catalogError) && !catalog?.items.length ? "couldn't load listings" : catalog?.listingsScanBoundHit ? "in catalog scan (capped)" : "in catalog scan", icon: Tag, retry: null },
            { label: "Created", value: catalogCountDisplay({ loading: catalogLoading, sourceFailed: Boolean(catalog?.registryError ?? catalogError), hasUsableData: Boolean(catalog?.collections.length), count: created.length }), hint: (catalog?.registryError ?? catalogError) && !catalog?.collections.length ? "couldn't load collections" : "", icon: Palette, retry: null },
            {
              label: "Recent activity",
              value: activityLoading ? "—" : activityError ? null : String(events.length),
              hint: activityLoading
                ? "loading…"
                : activityError
                  ? "Couldn't load recent activity."
                  : "from the last ~66 minutes",
              icon: Activity,
              retry: activityError ? () => setActivityNonce((n) => n + 1) : null,
            },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-line bg-surface/80 px-3 py-3 sm:px-4">
              <p className="flex items-center gap-1.5 text-[10px] text-mute"><stat.icon size={14} aria-hidden="true" />{stat.label}</p>
              {stat.value !== null ? (
                <p className="num mt-1 text-[18px] font-semibold tracking-tight">{stat.value}</p>
              ) : (
                <button type="button" onClick={stat.retry ?? undefined} className="focus-ring mt-1 inline-flex min-h-11 items-center gap-1.5 text-[12px] font-medium text-paper underline underline-offset-4">
                  <RefreshCw size={12} aria-hidden="true" /> Retry
                </button>
              )}
              {stat.hint ? <p className="mt-0.5 text-[10px] leading-4 text-faint">{stat.hint}</p> : null}
            </div>
          ))}
        </div>
        {owned && (owned.partial || owned.unsupportedCollections > 0) ? (
          <p role="alert" className="relative mt-3 flex items-start gap-1.5 text-[11.5px] leading-5 text-gold">
            <TriangleAlert size={13} aria-hidden="true" className="mt-0.5 shrink-0" />
            <span>
              Some collections are too large to list fully here{owned.unsupportedCollections > 0 ? " and " + owned.unsupportedCollections + " could not be read" : ""}, so “Collected” may not include every token this address owns.
            </span>
          </p>
        ) : null}
      </section>

      <section className="mt-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Toggle-button view switcher (aria-pressed), consistent with
              wallet/collection; not a tablist, so no tabpanel wiring owed. */}
          <div className="scrollbar-hide -mx-1 flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-line bg-surface p-1 [mask-image:linear-gradient(90deg,#000_94%,transparent)]" role="group" aria-label="Portfolio sections">
            {([
              ["collected", "Collected", Grid2X2],
              ["listed", "Listed", Tag],
              ["created", "Created", Palette],
              ...(ownProfile ? [["favorited", "Favorited", Heart] as const] : []),
              ["offers", "Offers", HandCoins],
              ["activity", "Activity", Activity],
            ] as const).map(([value, label, Icon]) => (
              <button key={value} type="button" aria-pressed={tab === value} onClick={() => setTab(value)}
                className={"focus-ring inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-[11.5px] transition " + (tab === value ? "bg-paper text-ink" : "text-mute hover:text-paper")}>
                <Icon size={14} aria-hidden="true" /> {label}
              </button>
            ))}
          </div>
        </div>

        {tab === "activity" ? (
          <div className="mt-4">
            <p className="mb-3 text-[11.5px] leading-5 text-faint">
              Marketplace activity from the last ~66 minutes; older activity is not shown.
            </p>
            {activityError && events.length ? (
              <p role="alert" className="mb-3 flex flex-wrap items-center gap-2 text-xs text-mute">
                <TriangleAlert size={14} aria-hidden="true" />
                <span>Recent activity couldn&apos;t be loaded right now.</span>
                <button type="button" onClick={() => setActivityNonce((n) => n + 1)} className="focus-ring inline-flex min-h-11 items-center gap-1.5 underline underline-offset-4 text-paper">
                  <RefreshCw size={12} aria-hidden="true" /> Retry
                </button>
              </p>
            ) : null}
            {activityLoading ? (
              <div className="flex items-center gap-3 py-12 text-[13px] text-faint"><Loader2 size={14} aria-hidden="true" className="animate-spin" /> Reading recent marketplace activity…</div>
            ) : activityError && !events.length ? (
              <p role="alert" className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-surface px-5 py-6 text-[13px] text-mute">
                <TriangleAlert size={14} aria-hidden="true" />
                <span>Recent activity couldn&apos;t be loaded, so whether events involve this address is unknown — this is not an empty history.</span>
                <button type="button" onClick={() => setActivityNonce((n) => n + 1)} className="focus-ring inline-flex min-h-11 items-center gap-1.5 underline underline-offset-4 text-paper">
                  <RefreshCw size={12} aria-hidden="true" /> Retry
                </button>
              </p>
            ) : (
              <ActivityTable events={events} empty="No recent onchain marketplace events involve this address." />
            )}
          </div>
        ) : tab === "favorited" ? (
          <div className="mt-4">
            <p className="mb-3 text-[11.5px] leading-5 text-faint">
              Your watchlist, stored only in this browser. Favorited items in the current
              catalog scan show live prices; the rest link straight to the item.
            </p>
            {favoritedCollections.length ? (
              <ul className="mb-4 divide-y divide-line border border-line">
                {favoritedCollections.map(({ address: collectionAddress, summary }) => (
                  <li key={collectionAddress}>
                    <Link href={"/collections/" + collectionAddress + "/"} className="focus-ring flex min-h-11 items-center justify-between gap-3 px-4 py-2.5">
                      <span className="min-w-0 truncate text-[13.5px] font-medium text-paper">{summary?.name ?? shortAddress(collectionAddress)}</span>
                      <span className="num shrink-0 text-[12px] text-mute">{summary?.floorEth != null ? "Floor " + formatEth(summary.floorEth) + " ETH" : "No floor in scan"}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
            {favoritedItems.length ? <ItemGrid items={favoritedItems} /> : null}
            {favoritedUnresolved.length && !catalogLoading ? (
              <ul className="mt-4 divide-y divide-line border border-line">
                {favoritedUnresolved.map((id) => (
                  <li key={id}>
                    <Link href={"/items/" + encodeURIComponent(id) + "/"} className="focus-ring num flex min-h-11 items-center truncate px-4 py-2 text-[12.5px] text-body hover:text-paper">
                      {id.includes(":") ? shortAddress(id.split(":")[0]) + " · #" + id.split(":").slice(1).join(":") : id}
                      <span className="ml-2 text-faint">not in current catalog scan</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
            {!favoritedItems.length && !favoritedCollections.length && !favoritedUnresolved.length ? (
              <EmptyState icon={Heart} className="rounded-2xl border border-line bg-surface px-5 py-12">
                <p className="mt-4 text-[14px] font-medium">Nothing favorited yet</p>
                <p className="mt-2 text-[12px] text-mute">Tap the heart on any item or collection and it appears here.</p>
                <Link href="/explore" className="btn-secondary mt-5"><Compass size={14} aria-hidden="true" />Explore NFTs</Link>
              </EmptyState>
            ) : null}
          </div>
        ) : tab === "offers" ? (
          <div className="mt-4">
            <p className="mb-3 text-[11.5px] leading-5 text-faint">
              Offers received are read from the onchain offer book for tokens this address
              owns (newest 50 offers per item), plus collection-wide offers recorded in this
              browser for collections it created. Offers made here are this browser&apos;s
              records{ownProfile ? "" : " for this address"} — there is no global bidder index,
              so offers made from other devices are not shown.
            </p>
            {chainOffers === null ? (
              <p className="mb-3 flex items-start gap-2 border border-line bg-surface px-4 py-3.5 text-[12.5px] leading-5 text-mute">
                <HandCoins size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
                <span>The onchain offer book is not enabled for this deployment yet; any offers below are browser-local records, not onchain bids.</span>
              </p>
            ) : null}
            {offersError && !profileOfferRows.received.length && !profileOfferRows.made.length ? (
              <p role="alert" className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-surface px-5 py-6 text-[13px] text-mute">
                <TriangleAlert size={14} aria-hidden="true" />
                <span>Onchain offers couldn&apos;t be read, so whether offers exist is unknown — this is not an empty offer book.</span>
                <button type="button" onClick={() => { setChainOffers(undefined); setOffersNonce((n) => n + 1); }} className="focus-ring inline-flex min-h-11 items-center gap-1.5 underline underline-offset-4 text-paper">
                  <RefreshCw size={12} aria-hidden="true" /> Retry
                </button>
              </p>
            ) : chainOffers === undefined && ownedLoading ? (
              <div className="flex items-center gap-3 py-12 text-[13px] text-faint"><Loader2 size={14} aria-hidden="true" className="animate-spin" /> Reading offers…</div>
            ) : (
              <>
                {([
                  ["Offers received", profileOfferRows.received],
                  ["Offers made", profileOfferRows.made],
                ] as const).map(([label, rows]) => (
                  <div key={label} className="mb-6">
                    <h2 className="text-[15px] font-semibold">{label}</h2>
                    {rows.length ? (
                      <ul className="mt-3 divide-y divide-line border border-line">
                        {rows.map((offer) => (
                          <li key={offer.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5">
                            <span className="num text-[13.5px] font-semibold text-paper">{offer.priceEth !== null ? formatEth(offer.priceEth) + " ETH" : offer.amount ? formatPaymentAmount(BigInt(offer.amount), offer.paymentToken) : "—"}</span>
                            {offer.tokenId !== null && offer.itemId ? (
                              <Link href={"/items/" + encodeURIComponent(offer.itemId) + "/"} className="inline-flex min-h-11 items-center text-[13px] text-body hover:text-paper hover:underline">
                                {offer.collectionName} <span className="num text-faint">#{offer.tokenId}</span>
                              </Link>
                            ) : (
                              <Link href={"/collections/" + offer.collectionKey + "/"} className="inline-flex min-h-11 items-center text-[13px] text-body hover:text-paper hover:underline">
                                Any item in {offer.collectionName}
                              </Link>
                            )}
                            <span className="text-[11.5px] text-faint">
                              {offer.source === "local" ? "This browser" : "Onchain"}
                              {offer.from ? " · from " + shortAddress(offer.from) : ""}
                              {offer.expiresAt ? " · expires " + new Date(offer.expiresAt * 1000).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : ""}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-[12.5px] text-mute">
                        {label === "Offers received"
                          ? "No active offers on tokens this address owns were found in the offer-book scan."
                          : "No offers by this address are recorded in this browser."}
                      </p>
                    )}
                  </div>
                ))}
              </>
            )}
          </div>
        ) : tab === "created" ? (
          <div className="mt-4">
            {catalogLoading ? (
              <div className="flex items-center gap-3 py-12 text-[13px] text-faint"><Loader2 size={14} aria-hidden="true" className="animate-spin" /> Reading created collections…</div>
            ) : created.length ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {created.map((row) => {
                  const cover = (catalog?.items ?? []).find((i) => i.collectionKey === row.key && i.image)?.image ?? null;
                  return (
                    <Link key={row.key} href={"/collections/" + (row.address ?? row.key) + "/"} className="lift group flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 focus-ring">
                      <span className="size-14 shrink-0 overflow-hidden rounded-xl border border-line bg-surface-2">
                        {cover ? (
                          <GatewayImg src={cover} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
                        ) : (
                          <span className="grid size-full place-items-center text-[16px] font-semibold uppercase text-paper">{row.name.slice(0, 1)}</span>
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-semibold text-paper">{row.name}</span>
                        <span className="num mt-0.5 block text-[12px] text-mute">
                          {row.category} · {row.itemCount === null ? "—" : compact(row.itemCount)} items · {compact(row.listedCount)} listed
                          {row.floorEth !== null ? " · floor " + formatEth(row.floorEth) + " ETH" : ""}
                        </span>
                      </span>
                      <ArrowUpRight size={16} aria-hidden="true" className="shrink-0 text-faint group-hover:text-paper" />
                    </Link>
                  );
                })}
              </div>
            ) : (
              <EmptyState icon={Palette} className="rounded-2xl border border-line bg-surface px-5 py-12">
                <p className="mt-4 text-[14px] font-medium">No collections created by this address</p>
                <p className="mt-2 text-[12px] text-mute">Collections registered by this wallet appear here.</p>
                {ownProfile ? <Link href="/studio" className="btn-secondary mt-5"><Brush size={14} aria-hidden="true" />Open Creator Studio</Link> : null}
              </EmptyState>
            )}
          </div>
        ) : (
          <>
          {tab === "collected" && shelves.length ? (
            <div className="mt-5">
              <h2 className="flex items-center gap-2 text-[15px] font-semibold"><Grid2X2 size={16} aria-hidden="true" className="text-mute" />Collections</h2>
              <div className="scrollbar-hide -mx-1 mt-3 flex gap-3 overflow-x-auto px-1 pb-1">
                {shelves.map((shelf) => (
                  <Link key={shelf.key} href={"/collections/" + shelf.key + "/"} className="lift group w-[220px] shrink-0 overflow-hidden rounded-2xl border border-line bg-surface focus-ring">
                    <span className="block aspect-[16/9] overflow-hidden bg-surface-2">
                      {shelf.cover ? (
                        <GatewayImg src={shelf.cover} alt="" loading="lazy" decoding="async" className="size-full object-cover transition duration-500 group-hover:scale-[1.04]" />
                      ) : (
                        <span className="grid size-full place-items-center text-[21px] font-semibold uppercase text-paper">{shelf.name.slice(0, 1)}</span>
                      )}
                    </span>
                    <span className="block p-3.5">
                      <span className="block truncate text-[13.5px] font-semibold text-paper">{shelf.name}</span>
                      <span className="num mt-0.5 block text-[12px] text-mute">
                        {compact(shelf.count)} owned
                        {shelf.floorEth !== null ? " · floor " + formatEth(shelf.floorEth) + " ETH" : ""}
                        {" · "}{compact(shelf.listedCount)} listed by {ownProfile ? "you" : "owner"}
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
          <div className="mt-4">
            {loadingItems ? (
              <div className="flex items-center gap-3 py-12 text-[13px] text-faint"><Loader2 size={14} aria-hidden="true" className="animate-spin" /> Reading verified ownership…</div>
            ) : tab === "listed" && catalogError && !catalog ? (
              <p role="alert" className="flex items-center gap-2 py-12 text-[13px] text-gold">
                <TriangleAlert size={14} aria-hidden="true" /> Listings could not be read right now, so this is unknown — not “no listings”.
              </p>
            ) : activeTabItems.length ? (
              <>
                <ItemGrid items={activeTabItems} />
                {tab === "collected" && ownProfile && unlistedOwned.length ? (
                  <div className="mt-5 border border-line bg-surface p-4">
                    <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-[.14em] text-faint"><Tag size={13} aria-hidden="true" />Sell an owned piece</p>
                    <ul className="mt-2 divide-y divide-line">
                      {unlistedOwned.map((item) => (
                        <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                          <span className="min-w-0 truncate text-[12.5px] text-body">{item.name} <span className="text-faint">· {item.collectionName} #{item.tokenId}</span></span>
                          <Link href={"/sell?collection=" + item.collectionKey + "&tokenId=" + item.tokenId} className="btn-secondary shrink-0 text-[11px]">
                            <Tag size={12} aria-hidden="true" /> Sell
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {tab === "collected" && collected.some((item) => item.listingId !== null) ? (
                  <p className="mt-3 text-[11px] leading-5 text-faint">Owned pieces with a price above are currently listed by this address at that price.</p>
                ) : null}
              </>
            ) : (
              <EmptyState icon={tab === "collected" ? PackageOpen : Tag} className="rounded-2xl border border-line bg-surface px-5 py-12">
                <p className="mt-4 text-[14px] font-medium">{tab === "collected" ? "No collected NFTs found" : "No active listings"}</p>
                <p className="mt-2 max-w-[440px] text-[12px] leading-5 text-mute">{tab === "collected" ? "PLUCO checks registered collections for tokens currently owned by this address." : "NFTs you list for sale on PLUCO will appear here."}</p>
                <Link href="/explore" className="btn-secondary mt-5"><Compass size={14} aria-hidden="true" />Explore NFTs</Link>
              </EmptyState>
            )}
            {tab === "collected" && owned?.partial ? <p className="mt-3 text-[11px] leading-5 text-mute">Some collections are too large to list fully here. This view may not include every token in those collections.</p> : null}
            {tab === "collected" && owned?.unsupportedCollections ? <p className="mt-2 text-[11px] leading-5 text-mute">{owned.unsupportedCollections} collection(s) could not be read.</p> : null}
            {ownedError ? <p role="alert" className="mt-3 flex items-center gap-2 text-[11px] text-gold"><TriangleAlert size={14} aria-hidden="true" />{ownedError}</p> : null}
          </div>
          </>
        )}
      </section>
    </div>
  );
}
