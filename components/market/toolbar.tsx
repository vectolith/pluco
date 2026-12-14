"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import { SortKey } from "@/lib/market/types";
import { cn } from "@/lib/cn";

export const SORT_LABELS: { key: SortKey; label: string }[] = [
  { key: "recent", label: "Recently listed" },
  { key: "price-asc", label: "Price: low to high" },
  { key: "price-desc", label: "Price: high to low" },
  { key: "rarity", label: "Rarity rank" },
  { key: "token-asc", label: "Token ID" },
];

export function Toolbar({
  query,
  onQuery,
  sort,
  onSort,
  resultCount,
  totalCount,
  onToggleFilters,
  filtersOpen,
}: {
  query: string;
  onQuery: (value: string) => void;
  sort: SortKey;
  onSort: (value: SortKey) => void;
  resultCount: number;
  totalCount: number;
  onToggleFilters: () => void;
  filtersOpen: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.5 border-b border-line pb-3">
      <button
        type="button"
        onClick={onToggleFilters}
        aria-expanded={filtersOpen}
        className="focus-ring flex items-center gap-2 border border-line bg-surface px-3 py-2 text-[12px] text-paper lg:hidden"
      >
        <SlidersHorizontal size={13} /> Filters
      </button>

      <label className="relative flex min-w-[180px] flex-1 items-center">
        <Search size={13} className="pointer-events-none absolute left-2.5 text-faint" />
        <input
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder="Search items, collections, #token"
          aria-label="Search the marketplace"
          className="w-full border border-line bg-surface py-2 pl-8 pr-3 text-[12.5px] text-paper placeholder:text-faint focus:border-line-strong focus:outline-none"
        />
      </label>

      <p className="num hidden text-[12px] text-faint sm:block">
        {resultCount.toLocaleString()} of {totalCount.toLocaleString()}
      </p>

      <label className="flex items-center gap-2 border border-line bg-surface px-2.5 py-1.5">
        <span className="text-[11px] uppercase tracking-[.14em] text-faint">Sort</span>
        <select
          value={sort}
          onChange={(event) => onSort(event.target.value as SortKey)}
          aria-label="Sort items"
          className="bg-transparent text-[12px] text-paper focus:outline-none"
        >
          {SORT_LABELS.map((option) => (
            <option key={option.key} value={option.key} className="bg-ink text-paper">
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

export function Segmented<T extends string>({ options, value, onChange, label }: { options: { key: T; label: string; count?: number }[]; value: T; onChange: (next: T) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="flex flex-wrap gap-px border border-line bg-line">
      {options.map((option) => (
        <button
          key={option.key}
          role="tab"
          aria-selected={value === option.key}
          onClick={() => onChange(option.key)}
          className={cn(
            "focus-ring flex-1 whitespace-nowrap px-3.5 py-2 text-[12px] transition",
            value === option.key ? "bg-paper text-ink" : "bg-surface text-mute hover:text-paper"
          )}
        >
          {option.label}
          {option.count !== undefined ? <span className="num ml-1.5 opacity-60">{option.count}</span> : null}
        </button>
      ))}
    </div>
  );
}
