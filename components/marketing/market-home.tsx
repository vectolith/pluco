"use client";

/**
 * Marketplace home structure: featured listings hero, trending collections
 * table, category strip and notable collection cards — all read live from
 * Base through the shared catalog. Empty states stay honest.
 */

import { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, Compass, Flame, Inbox, LayoutGrid, Loader2, Plus, RefreshCw, Sparkles, Store, TriangleAlert, Trophy, TrendingUp } from "lucide-react";
import { categoryIcon, EmptyState, STAT_ICONS } from "@/components/ui/market-icons";
import { useCatalog } from "@/lib/market/use-catalog";
import { COLLECTION_CATEGORIES } from "@/lib/collection-categories";
import { compact, formatEth, listedPercentLabel } from "@/lib/market/format";
import { CollectionSummary, CollectionSummaryWithCover, MarketItem } from "@/lib/market/types";
import { GatewayImg } from "@/components/ui/gateway-img";
import { EthIcon } from "@/components/ui/eth-icon";
import { Circuitry } from "@/components/ui/circuitry";
import { ArtworkUnavailable } from "@/components/market/generative-tile";
import { useActivityStats, statsFor } from "@/lib/market/use-activity-stats";
import { ACTIVITY_STATS_NOTE, CATALOG_SCAN_NOTE, distinctSellers, listedPercent } from "@/lib/market/collection-stats";

function CatalogError({ error, reload, className = "mt-6" }: { error: string; reload: () => void; className?: string }) {
  return (
    <div className={className + " flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface px-5 py-8 text-[13px] text-mute"} role="alert">
      <TriangleAlert size={16} aria-hidden="true" className="shrink-0 text-faint" />
      <span className="min-w-0 flex-1">{error}</span>
      <button type="button" onClick={reload} className="btn-secondary shrink-0 px-4 text-[12.5px]">
        <RefreshCw size={14} aria-hidden="true" /> Retry
      </button>
    </div>
  );
}


/**
 * "Live" pill bound to the catalog's actual freshness: it only claims
 * live when a catalog was read inside the freshness window; a stale
 * catalog says how old it is, and no catalog says so instead.
 */
function liveLabel(state: { loading: boolean; catalog: unknown; error: string | null; stale: boolean; catalogAgeSeconds: number | null }, freshText: string): string {
  if (!state.catalog) return state.loading ? "Loading marketplace…" : "Marketplace data unavailable";
  if (state.stale) {
    const age = state.catalogAgeSeconds;
    const ageText = age === null ? "stale" : age < 120 ? `${age}s old` : `${Math.round(age / 60)}m old`;
    return `Data ${ageText} — revalidating`;
  }
  return freshText;
}

function collectionHref(c: CollectionSummary) {
  return c.address ? "/collections/" + c.address + "/" : "/explore/?q=" + encodeURIComponent(c.name);
}

function FeaturedCard({ item, large }: { item: MarketItem; large?: boolean }) {
  return (
    <Link
      href={"/items/" + encodeURIComponent(item.id) + "/"}
      className="group relative block overflow-hidden rounded-2xl border border-line bg-surface focus-ring"
    >
      <div className={large ? "aspect-[4/3] sm:aspect-auto sm:h-full sm:min-h-[368px]" : "aspect-[4/3]"}>
        {item.image ? (
          <GatewayImg src={item.image} alt="" loading={large ? "eager" : "lazy"} fetchPriority={large ? "high" : "auto"} decoding="async" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
        ) : (
          <ArtworkUnavailable label={item.name} />
        )}
      </div>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-4 pt-14 text-white">
        <p className="flex items-center gap-1 text-[12px] font-medium text-white/80">
          <span className="truncate">{item.collectionName}</span>
        </p>
        <div className="mt-1 flex flex-wrap items-end justify-between gap-x-3 gap-y-1.5">
          <h3 title={item.name} className={large ? "min-w-0 truncate text-[19px] sm:text-[24px]" : "min-w-0 flex-1 truncate text-[16px]"}>{item.name}</h3>
          {item.priceEth !== null ? (
            <p className="num flex shrink-0 items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-[13px] font-semibold">
              <EthIcon size={10} /> {formatEth(item.priceEth)} ETH
            </p>
          ) : null}
        </div>
      </div>
    </Link>
  );
}

export function FeaturedHero() {
  const { loading, catalog, error, reload, stale, catalogAgeSeconds } = useCatalog();
  const items = useMemo(
    () => (catalog?.items ?? []).filter((i) => i.priceEth !== null).slice(0, 5),
    [catalog]
  );

  return (
    <section className="relative overflow-hidden border-b border-line">
      <Circuitry variant="hero" />
      <div className="circuitry-veil pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="wrap relative z-10 py-10 sm:py-14">
        <div className="mx-auto max-w-[720px] text-center">
          <p className="rise glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11.5px] font-medium text-body">
            <span className="live-dot" aria-hidden="true" /> {liveLabel({ loading, catalog, error, stale, catalogAgeSeconds }, "Live marketplace")}
          </p>
          <h1 className="rise rise-1 mt-5 text-balance text-[33px] font-semibold leading-[1.02] tracking-[-0.04em] sm:text-[49px]">
            Discover, collect and sell <span className="text-shine">digital art</span>.
          </h1>
          <p className="rise rise-2 mx-auto mt-4 max-w-[560px] text-[15px] leading-7 text-body">
            Your art deserves a market that treats it seriously. Independent creators launch
            collections with a supply of up to 200 pieces and earn royalties on resales
            through the PLUCO marketplace — onchain, with fees and registry rules disclosed up front.
          </p>
          <div className="rise rise-3 mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/explore" className="btn btn-light h-11 px-5 text-[13.5px]">
              <Compass size={16} aria-hidden="true" /> Explore <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link href="/launch" className="btn-secondary h-11 px-5 text-[13.5px]">
              <Plus size={16} aria-hidden="true" /> Create a collection
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="mt-10 flex min-h-[368px] items-center gap-3 rounded-2xl border border-line bg-surface px-5 py-10 text-[13px] text-faint" role="status">
            <Loader2 size={16} aria-hidden="true" className="animate-spin" /> Reading featured listings…
          </div>
        ) : error && !items.length ? (
          <CatalogError error={error} reload={reload} className="mt-10" />
        ) : items.length ? (
          <>
          <p className="mt-10 text-[12px] text-mute">Latest listings on PLUCO. <span className="text-faint">{CATALOG_SCAN_NOTE}</span></p>
          <div className="mt-3 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
            <FeaturedCard item={items[0]} large />
            <div className="grid grid-cols-2 gap-4">
              {items.slice(1, 5).map((item) => (
                <FeaturedCard key={item.id} item={item} />
              ))}
            </div>
          </div>
          </>
        ) : (
          <EmptyState icon={Store} className="mt-10 rounded-2xl border border-dashed border-line-strong p-8">
            <h2 className="mt-4 text-[18px]">The market opens with its first listing.</h2>
            <p className="mx-auto mt-2 max-w-[440px] text-[13px] leading-6 text-mute">
              No active listings right now. Featured pieces appear here as sellers list them.
            </p>
            <Link href="/mint" className="btn btn-light mt-5 h-10 px-5 text-[13px]"><Sparkles size={14} aria-hidden="true" />Mint the first piece</Link>
          </EmptyState>
        )}
      </div>
    </section>
  );
}

export function TrendingTable() {
  const { loading, catalog, error, reload, stale, catalogAgeSeconds } = useCatalog();
  const activityStats = useActivityStats();
  const rows = useMemo(
    () =>
      [...(catalog?.collections ?? [])]
        .sort((a, b) => {
          // Unknown window volume/sales rank last, never as a measured zero.
          const volumeA = statsFor(activityStats, a.key)?.volumeEth ?? a.volumeEth ?? null;
          const volumeB = statsFor(activityStats, b.key)?.volumeEth ?? b.volumeEth ?? null;
          const salesA = statsFor(activityStats, a.key)?.sales ?? null;
          const salesB = statsFor(activityStats, b.key)?.sales ?? null;
          const byVolume = volumeA === null && volumeB === null ? 0 : volumeA === null ? 1 : volumeB === null ? -1 : volumeB - volumeA;
          const bySales = salesA === null && salesB === null ? 0 : salesA === null ? 1 : salesB === null ? -1 : salesB - salesA;
          return byVolume || bySales || b.listedCount - a.listedCount || a.name.localeCompare(b.name);
        })
        .slice(0, 10),
    [catalog, activityStats]
  );

  return (
    <section className="wrap py-10 sm:py-14" aria-labelledby="trending-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow flex items-center gap-1.5"><Flame size={14} aria-hidden="true" /> Trending</p>
          <h2 id="trending-heading" className="mt-2 text-[23px] sm:text-[28px]">Trending collections</h2>
          <p className="mt-1 max-w-[560px] text-[12px] leading-5 text-faint">Ranked by sale volume in the recent activity window, then by listed count. {ACTIVITY_STATS_NOTE} {CATALOG_SCAN_NOTE}</p>
        </div>
        <div className="flex gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3.5 py-1.5 text-[12px] font-semibold text-ink"><span className="live-dot" aria-hidden="true" />{liveLabel({ loading, catalog, error, stale, catalogAgeSeconds }, "Live")}</span>
          <Link href="/rankings" className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-[12px] font-medium text-body transition hover:border-line-strong hover:text-paper">
            <Trophy size={14} aria-hidden="true" /> All rankings
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="mt-6 flex min-h-[280px] items-center gap-3 rounded-2xl border border-line bg-surface px-5 py-8 text-[13px] text-faint" role="status">
          <Loader2 size={14} aria-hidden="true" className="animate-spin" /> Ranking collections…
        </div>
      ) : error && !rows.length ? (
        <CatalogError error={error} reload={reload} />
      ) : !rows.length ? (
        <EmptyState icon={Inbox} className="mt-6 rounded-2xl border border-line bg-surface px-5 py-8">
          <p className="mt-3 max-w-[480px] text-[13px] leading-6 text-mute">
            No registered collections yet. Trending fills in from real registry and listing data —
            nothing is estimated.
          </p>
        </EmptyState>
      ) : (
        <div className="mt-6 grid gap-x-10 lg:grid-cols-2">
          {[rows.slice(0, 5), rows.slice(5, 10)].filter((half) => half.length > 0).map((half, halfIndex) => (
            <div key={halfIndex} tabIndex={0} role="region" aria-label={"Trending collections, ranks " + (halfIndex * 5 + 1) + " to " + (halfIndex * 5 + half.length)} className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-line text-[11px] text-faint">
                    <th scope="col" className="py-2.5 pr-2 font-medium"><span aria-hidden="true">#</span><span className="sr-only">Rank</span></th>
                    <th scope="col" className="py-2.5 font-medium">Collection</th>
                    <th scope="col" className="py-2.5 text-right font-medium"><span className="inline-flex items-center gap-1"><STAT_ICONS.floor size={14} aria-hidden="true" />Floor</span></th>
                    <th scope="col" className="py-2.5 pl-3 text-right font-medium"><span className="inline-flex items-center gap-1"><STAT_ICONS.volume size={12} aria-hidden="true" />Volume</span></th>
                    <th scope="col" className="hidden py-2.5 pl-3 text-right font-medium sm:table-cell"><span className="inline-flex items-center gap-1"><STAT_ICONS.sales size={12} aria-hidden="true" />Sales</span></th>
                    <th scope="col" className="hidden py-2.5 pl-3 text-right font-medium lg:table-cell"><span className="inline-flex items-center gap-1"><STAT_ICONS.items size={14} aria-hidden="true" />Items</span></th>
                    <th scope="col" className="hidden py-2.5 pl-3 text-right font-medium md:table-cell"><span className="inline-flex items-center gap-1"><STAT_ICONS.listed size={14} aria-hidden="true" />Listed</span></th>
                  </tr>
                </thead>
                <tbody>
                  {half.map((row, i) => (
                    <tr key={row.key} className="border-b border-line/60 transition last:border-0 hover:bg-paper/[.03]">
                      <td className="num py-3 pr-2 text-[12px] text-faint">{halfIndex * 5 + i + 1}</td>
                      <td className="max-w-[220px] py-3">
                        <Link href={collectionHref(row)} className="flex min-h-[44px] items-center gap-2.5">
                          <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-surface-2 text-[13px] font-semibold uppercase text-paper">
                            {row.coverImage ? (
                              <GatewayImg src={row.coverImage} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
                            ) : (
                              row.name.slice(0, 1)
                            )}
                          </span>
                          <span className="min-w-0">
                            <span className="flex items-center gap-1 text-[13.5px] font-semibold text-paper">
                              <span className="truncate">{row.name}</span>
                            </span>
                            <span className="block truncate text-[11.5px] text-faint">{row.category} · {compact(row.listedCount)} listed</span>
                          </span>
                        </Link>
                      </td>
                      <td className="num py-3 text-right text-[13px] font-medium text-paper">
                        {row.floorEth === null ? <span className="text-faint">—</span> : (
                          <span className="inline-flex items-center gap-1.5"><EthIcon size={11} />{formatEth(row.floorEth)} ETH</span>
                        )}
                      </td>
                      <td className="num py-3 pl-3 text-right text-[13px] text-body">
                        {(() => { const volume = statsFor(activityStats, row.key)?.volumeEth ?? row.volumeEth; return volume == null ? <span className="text-faint">—</span> : formatEth(volume); })()}
                      </td>
                      <td className="num hidden py-3 pl-3 text-right text-[13px] text-body sm:table-cell">
                        {statsFor(activityStats, row.key) === null ? <span className="text-faint">—</span> : compact(statsFor(activityStats, row.key)!.sales)}
                      </td>
                      <td className="num hidden py-3 pl-3 text-right text-[13px] text-body lg:table-cell">
                        {row.itemCount === null ? <span className="text-faint">—</span> : compact(row.itemCount)}
                      </td>
                      <td className="num hidden py-3 pl-3 text-right text-[13px] text-body md:table-cell">
                        {compact(row.listedCount)}
                        {listedPercent(row.listedCount, row.itemCount) !== null ? <span className="text-faint"> · {listedPercentLabel(listedPercent(row.listedCount, row.itemCount))}</span> : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

// Category strings exactly as stored at launch (app/launch) and therefore
// as they appear on catalog items; the strip only shows categories with
// active listings, never zero-listing placeholders.
const CATEGORIES: readonly string[] = COLLECTION_CATEGORIES;

export function CategoryStrip() {
  const { catalog, loading } = useCatalog();
  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of catalog?.items ?? []) if (item.priceEth !== null) map.set(item.category, (map.get(item.category) ?? 0) + 1);
    return map;
  }, [catalog]);
  const live = [...counts.entries()].filter(([, count]) => count > 0).sort((a, b) => b[1] - a[1]).map(([key]) => key);
  // Known launch categories first in their stored spelling, then any other
  // category string the catalog actually carries.
  const categories = [...CATEGORIES.filter((c) => live.includes(c)), ...live.filter((c) => !CATEGORIES.includes(c))].slice(0, 8);
  if (!categories.length && !loading) return null;

  return (
    <section className="border-y border-line" aria-labelledby="categories-heading">
      <div className="wrap py-8 sm:py-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow flex items-center gap-1.5"><LayoutGrid size={14} aria-hidden="true" /> Categories</p>
            <h2 id="categories-heading" className="mt-2 text-[21px] sm:text-[26px]">Browse by category</h2>
            <p className="mt-1 text-[12px] text-faint">Only categories with active listings right now.</p>
          </div>
          <Link href="/explore" className="link-underline inline-flex min-h-11 shrink-0 items-center gap-1.5 text-[12.5px] text-mute hover:text-paper"><Compass size={14} aria-hidden="true" />Explore all</Link>
        </div>
        <div tabIndex={0} role="region" aria-label="Browse by category" className="scrollbar-hide -mx-2 mt-4 flex gap-3 overflow-x-auto p-2 [mask-image:linear-gradient(90deg,#000_92%,transparent)]">
          {categories.map((category) => {
            const CategoryIcon = categoryIcon(category);
            return (
            <Link
              key={category}
              href={"/explore/?q=" + encodeURIComponent(category)}
              className="lift group w-[168px] shrink-0 rounded-2xl border border-line bg-surface p-4 focus-ring"
            >
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-surface-2 text-paper">
                <CategoryIcon size={18} aria-hidden="true" />
              </span>
              <span className="mt-3 block truncate text-[14px] font-semibold text-paper">{category}</span>
              <span className="num mt-0.5 block text-[12px] text-faint">
                {compact(counts.get(category) ?? 0)} listed
              </span>
            </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function NotableCollections() {
  const { loading, catalog, error, reload } = useCatalog();
  const activityStats = useActivityStats();
  const rows = useMemo(
    () =>
      [...(catalog?.collections ?? [])]
        .sort((a, b) => b.listedCount - a.listedCount || a.name.localeCompare(b.name))
        .slice(0, 4),
    [catalog]
  );
  const coverFor = (c: CollectionSummaryWithCover) =>
    c.coverImage ?? (catalog?.items ?? []).find((i) => i.collectionKey === c.key && i.image)?.image ?? null;

  if (!loading && !rows.length && !error) return null;

  return (
    <section className="wrap py-10 sm:py-14" aria-labelledby="notable-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow flex items-center gap-1.5"><TrendingUp size={14} aria-hidden="true" /> Notable</p>
          <h2 id="notable-heading" className="mt-2 text-[23px] sm:text-[28px]">Notable collections</h2>
          <p className="mt-1 max-w-[560px] text-[12px] leading-5 text-faint">Most listed right now. {ACTIVITY_STATS_NOTE}</p>
        </div>
        <Link href="/collections" className="link-underline inline-flex min-h-11 items-center gap-1.5 text-[12.5px] text-mute hover:text-paper"><LayoutGrid size={14} aria-hidden="true" />All collections</Link>
      </div>
      {loading ? (
        <div className="mt-6 flex min-h-[245px] items-center gap-3 text-[13px] text-faint" role="status">
          <Loader2 size={14} aria-hidden="true" className="animate-spin" /> Loading collections…
        </div>
      ) : error && !rows.length ? (
        <CatalogError error={error} reload={reload} />
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {rows.map((row) => {
            const cover = coverFor(row);
            return (
              <Link key={row.key} href={collectionHref(row)} className="lift group overflow-hidden rounded-2xl border border-line bg-surface focus-ring">
                <div className="aspect-[16/9] overflow-hidden bg-surface-2">
                  {cover ? (
                    <GatewayImg src={cover} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
                  ) : (
                    <ArtworkUnavailable label={row.name} />
                  )}
                </div>
                <div className="p-4">
                  <p className="flex items-center gap-1.5 text-[15px] font-semibold text-paper">
                    <span className="truncate">{row.name}</span>
                  </p>
                  <p className="mt-1 line-clamp-2 min-h-[36px] text-[12.5px] leading-[18px] text-mute">
                    {row.description && !row.description.startsWith("Unregistered") ? row.description : row.category + " collection on PLUCO."}
                  </p>
                  <dl className="mt-4 grid grid-cols-3 gap-x-2 gap-y-3 border-t border-line pt-3 text-center">
                    <div>
                      <dt className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-[.12em] text-faint"><STAT_ICONS.floor size={14} aria-hidden="true" />Floor</dt>
                      <dd className="num mt-1 text-[13px] font-semibold text-paper">{row.floorEth === null ? "—" : formatEth(row.floorEth)}</dd>
                    </div>
                    <div>
                      <dt className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-[.12em] text-faint"><STAT_ICONS.owners size={14} aria-hidden="true" />Sellers*</dt>
                      <dd className="num mt-1 text-[13px] font-semibold text-paper">{compact(distinctSellers((catalog?.items ?? []).filter((i) => i.collectionKey === row.key)))}</dd>
                    </div>
                    <div>
                      <dt className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-[.12em] text-faint"><STAT_ICONS.volume size={12} aria-hidden="true" />Volume</dt>
                      <dd className="num mt-1 text-[13px] font-semibold text-paper">
                        {(() => { const volume = statsFor(activityStats, row.key)?.volumeEth ?? row.volumeEth; return volume == null ? "—" : formatEth(volume); })()}
                      </dd>
                    </div>
                    <div>
                      <dt className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-[.12em] text-faint"><STAT_ICONS.sales size={12} aria-hidden="true" />Sales</dt>
                      <dd className="num mt-1 text-[13px] font-semibold text-paper">{statsFor(activityStats, row.key) === null ? "—" : compact(statsFor(activityStats, row.key)!.sales)}</dd>
                    </div>
                    <div>
                      <dt className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-[.12em] text-faint"><STAT_ICONS.listed size={14} aria-hidden="true" />Listed</dt>
                      <dd className="num mt-1 text-[13px] font-semibold text-paper">
                        {compact(row.listedCount)}
                        {listedPercent(row.listedCount, row.itemCount) !== null ? <span className="text-faint"> · {listedPercentLabel(listedPercent(row.listedCount, row.itemCount))}</span> : null}
                      </dd>
                    </div>
                    <div>
                      <dt className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-[.12em] text-faint"><STAT_ICONS.items size={14} aria-hidden="true" />Items</dt>
                      <dd className="num mt-1 text-[13px] font-semibold text-paper">{row.itemCount === null ? "—" : compact(row.itemCount)}</dd>
                    </div>
                  </dl>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
