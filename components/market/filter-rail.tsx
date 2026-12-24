"use client";

import { useState } from "react";
import { ChevronDown, RotateCcw, X } from "lucide-react";
import { activeFilterCount, toggle, toggleTrait, TraitFacet } from "@/lib/market/filters";
import { compact, formatEth } from "@/lib/market/format";
import { FilterState, StatusFilter } from "@/lib/market/types";
import { cn } from "@/lib/cn";

type FacetOption = { key: string; label: string; count: number };

function Group({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="border-b border-line py-4">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="focus-ring flex w-full items-center justify-between text-left">
        <span className="text-[11px] uppercase tracking-[.2em] text-mute">{title}</span>
        <ChevronDown size={14} className={cn("text-faint transition", open ? "" : "-rotate-90")} />
      </button>
      {open ? <div className="mt-3 space-y-1">{children}</div> : null}
    </section>
  );
}

function Check({ label, count, active, onChange }: { label: string; count?: number; active: boolean; onChange: () => void }) {
  return (
    <button
      type="button"
      onClick={onChange}
      aria-pressed={active}
      className={cn(
        "focus-ring flex w-full items-center gap-2.5 px-2 py-1.5 text-left text-[12.5px] transition",
        active ? "bg-paper/[.06] text-paper" : "text-body hover:bg-paper/[.03] hover:text-paper"
      )}
    >
      <span className={cn("grid h-3.5 w-3.5 shrink-0 place-items-center border text-[9px]", active ? "border-paper bg-paper text-ink" : "border-line-strong")}>
        {active ? "✓" : ""}
      </span>
      <span className="truncate">{label}</span>
      {count !== undefined ? <span className="num ml-auto shrink-0 text-[11px] text-faint">{compact(count)}</span> : null}
    </button>
  );
}

const STATUS: { key: StatusFilter; label: string }[] = [
  { key: "buy-now", label: "Buy now" },
  { key: "unlisted", label: "Not listed" },
  { key: "all", label: "All items" },
];

export function FilterRail({
  filters,
  onChange,
  categories,
  collections,
  facets,
  floorByCollection,
}: {
  filters: FilterState;
  onChange: (next: FilterState) => void;
  categories: FacetOption[];
  collections: FacetOption[];
  facets: TraitFacet[];
  floorByCollection: Map<string, number | null>;
}) {
  const [minPrice, setMinPrice] = useState(filters.minPrice?.toString() ?? "");
  const [maxPrice, setMaxPrice] = useState(filters.maxPrice?.toString() ?? "");
  const count = activeFilterCount(filters);

  function commitPrices() {
    const min = minPrice.trim() === "" ? null : Number(minPrice);
    const max = maxPrice.trim() === "" ? null : Number(maxPrice);
    onChange({
      ...filters,
      minPrice: min !== null && Number.isFinite(min) ? min : null,
      maxPrice: max !== null && Number.isFinite(max) ? max : null,
    });
  }

  return (
        <aside className="rounded-2xl border border-line bg-surface p-4 lg:sticky lg:top-[80px] lg:self-start">
          <div className="flex items-center justify-between pb-2">
            <p className="text-[13px] font-semibold text-paper">Filters</p>
        {count > 0 ? (
          <button
            type="button"
            onClick={() => onChange({ ...filters, status: "all", categories: [], collections: [], traits: {}, minPrice: null, maxPrice: null, query: "" })}
            className="focus-ring flex items-center gap-1.5 text-[11px] text-mute hover:text-paper"
          >
            <RotateCcw size={11} /> Clear {count}
          </button>
        ) : null}
      </div>

      <Group title="Status">
        {STATUS.map((status) => (
          <Check
            key={status.key}
            label={status.label}
            active={filters.status === status.key}
            onChange={() => onChange({ ...filters, status: filters.status === status.key ? "all" : status.key })}
          />
        ))}
      </Group>

      <Group title="Price (ETH)">
        <div className="flex items-center gap-2">
          <input
            inputMode="decimal"
            value={minPrice}
            onChange={(event) => setMinPrice(event.target.value)}
            onBlur={commitPrices}
            onKeyDown={(event) => { if (event.key === "Enter") commitPrices(); }}
            placeholder="Min"
            aria-label="Minimum price in ETH"
className="num w-full rounded-lg border border-line bg-ink px-3 py-2 text-[12px] text-paper placeholder:text-faint focus:border-accent/60 focus:outline-none"
              />
              <span className="text-faint">–</span>
          <input
            inputMode="decimal"
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
            onBlur={commitPrices}
            onKeyDown={(event) => { if (event.key === "Enter") commitPrices(); }}
            placeholder="Max"
            aria-label="Maximum price in ETH"
className="num w-full rounded-lg border border-line bg-ink px-3 py-2 text-[12px] text-paper placeholder:text-faint focus:border-accent/60 focus:outline-none"
              />
            </div>
        {filters.minPrice !== null || filters.maxPrice !== null ? (
          <button
            type="button"
            onClick={() => { setMinPrice(""); setMaxPrice(""); onChange({ ...filters, minPrice: null, maxPrice: null }); }}
            className="mt-2 text-[11px] text-mute hover:text-paper"
          >
            Reset range
          </button>
        ) : null}
      </Group>

      <Group title="Category">
        {categories.map((category) => (
          <Check key={category.key} label={category.label} count={category.count} active={filters.categories.includes(category.key)} onChange={() => onChange({ ...filters, categories: toggle(filters.categories, category.key) })} />
        ))}
      </Group>

      <Group title="Collections" defaultOpen={false}>
        {collections.map((collection) => (
          <Check
            key={collection.key}
            label={collection.label}
            count={collection.count}
            active={filters.collections.includes(collection.key)}
            onChange={() => onChange({ ...filters, collections: toggle(filters.collections, collection.key) })}
          />
        ))}
      </Group>

      {facets.map((facet) => (
        <Group key={facet.type} title={facet.type} defaultOpen={false}>
          {facet.values.map((value) => (
            <Check
              key={value.value}
              label={value.value}
              count={value.count}
              active={(filters.traits[facet.type] ?? []).includes(value.value)}
              onChange={() => onChange(toggleTrait(filters, facet.type, value.value))}
            />
          ))}
        </Group>
      ))}

      {floorByCollection.size ? (
        <div className="pt-4">
          <p className="text-[11px] uppercase tracking-[.2em] text-mute">Floors</p>
          <ul className="mt-2 space-y-1">
            {[...floorByCollection.entries()].slice(0, 6).map(([key, floor]) => (
              <li key={key} className="flex items-center justify-between text-[12px] text-body">
                <span className="truncate pr-2">{key}</span>
                <span className="num shrink-0 text-paper">{floor === null ? "—" : formatEth(floor) + " ETH"}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </aside>
  );
}

export function ActiveChips({ filters, onChange }: { filters: FilterState; onChange: (next: FilterState) => void }) {
  const chips: { label: string; clear: () => void }[] = [];
  if (filters.status !== "all") chips.push({ label: STATUS.find((s) => s.key === filters.status)?.label ?? "", clear: () => onChange({ ...filters, status: "all" }) });
  for (const category of filters.categories) chips.push({ label: category, clear: () => onChange({ ...filters, categories: toggle(filters.categories, category) }) });
  for (const collection of filters.collections) chips.push({ label: collection, clear: () => onChange({ ...filters, collections: toggle(filters.collections, collection) }) });
  for (const [type, values] of Object.entries(filters.traits)) {
    for (const value of values) chips.push({ label: type + ": " + value, clear: () => onChange(toggleTrait(filters, type, value)) });
  }
  if (filters.minPrice !== null) chips.push({ label: "≥ " + filters.minPrice + " ETH", clear: () => onChange({ ...filters, minPrice: null }) });
  if (filters.maxPrice !== null) chips.push({ label: "≤ " + filters.maxPrice + " ETH", clear: () => onChange({ ...filters, maxPrice: null }) });
  if (filters.query.trim()) chips.push({ label: "“" + filters.query.trim() + "”", clear: () => onChange({ ...filters, query: "" }) });

  if (!chips.length) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip, index) => (
        <button
          key={chip.label + index}
          type="button"
          onClick={chip.clear}
          className="focus-ring flex items-center gap-1.5 border border-line bg-surface px-2.5 py-1 text-[11.5px] text-paper"
        >
          {chip.label}
          <X size={11} className="text-faint" />
        </button>
      ))}
    </div>
  );
}
