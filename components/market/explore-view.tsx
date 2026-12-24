"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2, SlidersHorizontal } from "lucide-react";
import { ActiveChips, FilterRail } from "./filter-rail";
import { CollectionCard } from "./collection-card";
import { ItemGrid } from "./item-card";
import { Segmented, Toolbar } from "./toolbar";
import { SweepTray } from "./sweep-tray";
import { applyFilters, defaultFilters, priceExtent, traitFacets } from "@/lib/market/filters";
import { compact, formatEth } from "@/lib/market/format";
import { FilterState, StatusFilter } from "@/lib/market/types";
import { useCatalog } from "@/lib/market/use-catalog";

const PAGE_SIZE = 36;

export function ExploreView({ initialQuery = "" }: { initialQuery?: string }) {
  const { loading, catalog, error } = useCatalog();
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState<FilterState>({ ...defaultFilters(), query: initialQuery || searchParams.get("q") || "" });
  // The visible window is tied to the filter object it was opened for, so any
  // filter change starts a fresh page without an effect resetting state.
  const [visibleState, setVisibleState] = useState({ filters, count: PAGE_SIZE });
  if (visibleState.filters !== filters) setVisibleState({ filters, count: PAGE_SIZE });
  const visible = visibleState.count;
  const setVisible = (count: number) => setVisibleState({ filters, count });
  const [railOpen, setRailOpen] = useState(false);
  const [basket, setBasket] = useState<string[]>([]);

  const items = useMemo(() => catalog?.items ?? [], [catalog]);
  const collections = useMemo(() => catalog?.collections ?? [], [catalog]);

  // Facets are built from everything, not the filtered set, so the rail never
  // collapses to a single option after the first click.
  const facets = useMemo(() => traitFacets(items, 8), [items]);

  const categoryOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    return [...counts.entries()]
      .map(([key, count]) => ({ key, label: key, count }))
      .sort((a, b) => b.count - a.count);
  }, [items]);

  const collectionOptions = useMemo(
    () =>
      collections
        .map((collection) => ({ key: collection.key, label: collection.name, count: items.filter((item) => item.collectionKey === collection.key).length }))
        .filter((option) => option.count > 0)
        .sort((a, b) => b.count - a.count),
    [collections, items]
  );

  const floors = useMemo(() => {
    const map = new Map<string, number | null>();
    for (const collection of collections.slice(0, 8)) map.set(collection.name, collection.floorEth);
    return map;
  }, [collections]);

  const filtered = useMemo(() => applyFilters(items, filters), [items, filters]);
  const extent = useMemo(() => priceExtent(filtered), [filtered]);
  const selected = useMemo(() => filtered.filter((item) => basket.includes(item.id)), [filtered, basket]);

  function toggleBasket(id: string) {
    setBasket((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current, id]));
  }

      const listedCount = items.filter((item) => item.priceEth !== null).length;
      const chainCount = catalog?.chainItems ?? 0;
      const trending = useMemo(
        () =>
          [...collections]
            .filter((collection) => collection.floorEth !== null)
            .sort((a, b) => (b.volumeEth ?? 0) - (a.volumeEth ?? 0) || (b.listedCount ?? 0) - (a.listedCount ?? 0))
            .slice(0, 6),
        [collections]
      );

  if (loading) {
    return (
      <div className="flex items-center gap-3 border border-line bg-surface px-5 py-4 text-[13px] text-faint">
        <Loader2 size={14} className="animate-spin" /> Reading the market from Base…
      </div>
    );
  }

  return (
    <div className="pb-28">
      <div className="mb-6 grid gap-px border border-line bg-line sm:grid-cols-4">
        <div className="bg-surface px-4 py-3">
          <p className="text-[10px] uppercase tracking-[.18em] text-faint">Listed now</p>
          <p className="num mt-1 text-[16px] text-paper">{compact(listedCount)}</p>
        </div>
        <div className="bg-surface px-4 py-3">
          <p className="text-[10px] uppercase tracking-[.18em] text-faint">Lowest ask</p>
          <p className="num mt-1 text-[16px] text-paper">{extent ? formatEth(extent.min) + " ETH" : "—"}</p>
        </div>
        <div className="bg-surface px-4 py-3">
          <p className="text-[10px] uppercase tracking-[.18em] text-faint">Collections</p>
          <p className="num mt-1 text-[16px] text-paper">{compact(collections.length)}</p>
        </div>
        <div className="bg-surface px-4 py-3">
          <p className="text-[10px] uppercase tracking-[.18em] text-faint">On Base</p>
          <p className="num mt-1 text-[16px] text-paper">{compact(chainCount)} items</p>
        </div>
      </div>

          {trending.length ? (
            <section className="mb-8">
              <div className="mb-3 flex items-end justify-between gap-4">
                <div>
                  <p className="eyebrow">Trending</p>
                  <h2 className="mt-1 text-[20px]">Collections moving today</h2>
                </div>
                <Link href="/rankings" className="link-underline text-[12px] text-mute hover:text-paper">All rankings</Link>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                {trending.map((collection) => (
                  <CollectionCard key={collection.key} collection={collection} />
                ))}
              </div>
            </section>
          ) : null}

          {error ? (
            <p className="mb-5 border border-line bg-surface px-4 py-3 text-[12.5px] text-gold">
          {error} Live inventory is unavailable until the Base read succeeds. No sample inventory is substituted.
        </p>
      ) : null}

      <div className="mb-4">
        <Segmented<StatusFilter>
          label="Listing status"
          value={filters.status}
          onChange={(status) => setFilters({ ...filters, status })}
          options={[
            { key: "all", label: "All", count: items.length },
            { key: "buy-now", label: "Buy now", count: items.filter((item) => item.priceEth !== null).length },
            { key: "unlisted", label: "Not listed", count: items.filter((item) => item.priceEth === null).length },
          ]}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[236px_minmax(0,1fr)]">
        <div className={railOpen ? "block" : "hidden lg:block"}>
          <FilterRail
            filters={filters}
            onChange={setFilters}
            categories={categoryOptions}
            collections={collectionOptions}
            facets={facets}
            floorByCollection={floors}
          />
        </div>

        <div className="min-w-0">
          <Toolbar
            query={filters.query}
            onQuery={(query) => setFilters({ ...filters, query })}
            sort={filters.sort}
            onSort={(sort) => setFilters({ ...filters, sort })}
            resultCount={filtered.length}
            totalCount={items.length}
            filtersOpen={railOpen}
            onToggleFilters={() => setRailOpen(!railOpen)}
          />

          <div className="pt-3">
            <ActiveChips filters={filters} onChange={setFilters} />
          </div>

          {items.length === 0 ? (
            <div className="mt-6 border border-line bg-surface p-10">
              <p className="eyebrow">Live marketplace</p>
              <h2 className="mt-3 text-[20px]">No active listings on Base yet.</h2>
              <p className="mt-2 max-w-[460px] text-[13px] leading-6 text-mute">PLUCO only shows listings read from the deployed marketplace contract. No sample tokens, prices or seller wallets are substituted.</p>
              <div className="mt-5 flex flex-wrap gap-3"><Link href="/collections" className="btn btn-secondary text-[12px]">Browse registered collections</Link><Link href="/mint" className="btn text-[12px]">Mint a piece</Link></div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="mt-6 border border-line bg-surface p-10">
              <p className="eyebrow">Nothing matches</p>
              <h2 className="mt-3 text-[20px]">No items for this combination.</h2>
              <p className="mt-2 max-w-[420px] text-[13px] leading-6 text-mute">Loosen a filter or clear the search. Floors and listings update as sellers change them on Base.</p>
              <button type="button" onClick={() => setFilters(defaultFilters())} className="btn btn-secondary mt-5 text-[12px]">Reset filters</button>
            </div>
          ) : (
            <>
              <div className="mt-4">
                <ItemGrid items={filtered.slice(0, visible)} selectedIds={new Set(basket)} onSelect={toggleBasket} />
              </div>
              {visible < filtered.length ? (
                <div className="mt-6 flex items-center justify-center">
                  <button type="button" onClick={() => setVisible(visible + PAGE_SIZE)} className="btn btn-secondary text-[12px]">
                    Load {Math.min(PAGE_SIZE, filtered.length - visible)} more
                  </button>
                </div>
              ) : null}
            </>
          )}

          <p className="mt-6 flex items-center gap-2 text-[11px] leading-5 text-faint">
            <SlidersHorizontal size={11} />
            Only active listings and registered collections read from Base are shown. Historical sales and offers are not fabricated.
            <Link href="/collections" className="link-underline text-mute">Collections</Link>
          </p>
        </div>
      </div>

      <SweepTray items={selected} onClear={() => setBasket([])} onRemove={(id) => setBasket((current) => current.filter((value) => value !== id))} />
    </div>
  );
}
