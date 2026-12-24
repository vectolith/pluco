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
    <div className="flex flex-wrap items-center gap-2.5 pb-3">
      <button
        type="button"
        onClick={onToggleFilters}
        aria-expanded={filtersOpen}
        className="focus-ring flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5 text-[12px] font-medium text-paper lg:hidden"
      >
        <SlidersHorizontal size={13} /> Filters
      </button>

      <label className="relative flex min-w-[180px] flex-1 items-center">
        <Search size={14} className="pointer-events-none absolute left-4 text-faint" />
        <input
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder="Search by name, collection, or token"
          aria-label="Search the marketplace"
          className="h-11 w-full rounded-full border border-line bg-surface pl-10 pr-4 text-[13px] text-paper outline-none transition placeholder:text-faint focus:border-accent/60"
        />
      </label>

      <p className="num hidden text-[12px] text-faint sm:block">
        {resultCount.toLocaleString()} of {totalCount.toLocaleString()}
      </p>

      <label className="flex h-11 items-center gap-2 rounded-full border border-line bg-surface px-4">
        <span className="text-[11px] uppercase tracking-[.12em] text-faint">Sort</span>
        <select
          value={sort}
          onChange={(event) => onSort(event.target.value as SortKey)}
          aria-label="Sort items"
          className="bg-transparent text-[12.5px] font-medium text-paper focus:outline-none"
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
    <div role="tablist" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-full border border-line bg-surface p-1">
      {options.map((option) => (
        <button
          key={option.key}
          role="tab"
          aria-selected={value === option.key}
          onClick={() => onChange(option.key)}
          className={cn(
            "focus-ring whitespace-nowrap rounded-full px-4 py-2 text-[12.5px] font-medium transition",
            value === option.key ? "bg-accent text-white" : "text-mute hover:text-paper"
          )}
        >
          {option.label}
          {option.count !== undefined ? <span className="num ml-1.5 opacity-70">{option.count}</span> : null}
        </button>
      ))}
    </div>
  );
}
