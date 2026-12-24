import { EMPTY_FILTERS } from "./types.ts";
import type {
  FilterState,
  MarketItem,
  SortKey,
  StatusFilter,
} from "./types.ts";

/** Toggle a value inside an array without mutating the previous state. */
export function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export function toggleTrait(filters: FilterState, type: string, value: string): FilterState {
  const current = filters.traits[type] ?? [];
  const next = toggle(current, value);
  const traits = { ...filters.traits };
  if (next.length === 0) delete traits[type];
  else traits[type] = next;
  return { ...filters, traits };
}

export function activeFilterCount(filters: FilterState): number {
  let count = 0;
  if (filters.status !== "all") count += 1;
  count += filters.categories.length + filters.collections.length;
  count += Object.values(filters.traits).reduce((sum, values) => sum + values.length, 0);
  if (filters.minPrice !== null) count += 1;
  if (filters.maxPrice !== null) count += 1;
  if (filters.query.trim()) count += 1;
  return count;
}

export function matchesFilters(item: MarketItem, filters: FilterState): boolean {
  const query = filters.query.trim().toLowerCase();
  if (query) {
    const haystack = (item.name + " " + item.collectionName + " #" + item.tokenId).toLowerCase();
    if (!haystack.includes(query)) return false;
  }

  if (filters.status === "buy-now" && item.priceEth === null) return false;
  if (filters.status === "unlisted" && item.priceEth !== null) return false;
  if (filters.categories.length && !filters.categories.includes(item.category)) return false;
  if (filters.collections.length && !filters.collections.includes(item.collectionKey)) return false;

  if (filters.minPrice !== null || filters.maxPrice !== null) {
    if (item.priceEth === null) return false;
    if (filters.minPrice !== null && item.priceEth < filters.minPrice) return false;
    if (filters.maxPrice !== null && item.priceEth > filters.maxPrice) return false;
  }

  for (const [type, values] of Object.entries(filters.traits)) {
    if (!values.length) continue;
    const trait = item.traits.find((t) => t.type === type);
    if (!trait || !values.includes(trait.value)) return false;
  }

  return true;
}

const SORTERS: Record<SortKey, (a: MarketItem, b: MarketItem) => number> = {
  // Unlisted items sort to the back rather than counting as free.
  "price-asc": (a, b) => (a.priceEth ?? Infinity) - (b.priceEth ?? Infinity),
  "price-desc": (a, b) => (b.priceEth ?? -1) - (a.priceEth ?? -1),
  recent: (a, b) => (b.listedAt ?? 0) - (a.listedAt ?? 0) || b.tokenId - a.tokenId,
  "token-asc": (a, b) => a.tokenId - b.tokenId,
  rarity: (a, b) => (a.rarityRank ?? Infinity) - (b.rarityRank ?? Infinity),
};

export function applyFilters(items: MarketItem[], filters: FilterState): MarketItem[] {
  return items.filter((item) => matchesFilters(item, filters)).sort(SORTERS[filters.sort]);
}

export type TraitFacet = {
  type: string;
  values: { value: string; count: number }[];
};

/** Trait types present in the current result set, with counts, for the rail. */
export function traitFacets(items: MarketItem[], limitPerType = 12): TraitFacet[] {
  const byType = new Map<string, Map<string, number>>();
  for (const item of items) {
    for (const trait of item.traits) {
      let values = byType.get(trait.type);
      if (!values) {
        values = new Map();
        byType.set(trait.type, values);
      }
      values.set(trait.value, (values.get(trait.value) ?? 0) + 1);
    }
  }
  return [...byType.entries()]
    .map(([type, values]) => ({
      type,
      values: [...values.entries()]
        .map(([value, count]) => ({ value, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, limitPerType),
    }))
    .sort((a, b) => a.type.localeCompare(b.type));
}

export function priceExtent(items: MarketItem[]): { min: number; max: number } | null {
  const prices = items.map((i) => i.priceEth).filter((p): p is number => p !== null);
  if (!prices.length) return null;
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

export function statusLabel(status: StatusFilter): string {
  if (status === "buy-now") return "Buy now";
  if (status === "unlisted") return "Not listed";
  return "All items";
}

export function defaultFilters(): FilterState {
  return { ...EMPTY_FILTERS, traits: {} };
}
