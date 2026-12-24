import type { MarketItem, Trait } from "./types.ts";

/**
 * Trait rarity, computed the way marketplaces do it: each trait value's
 * frequency inside its own collection, summed into a score, then ranked.
 * Items without traits get a null rank instead of a meaningless number.
 */

export function rarityScores(items: MarketItem[]): Map<string, number> {
  const total = items.length || 1;
  const counts = new Map<string, number>();
  for (const item of items) {
    for (const trait of item.traits) {
      const key = trait.type + "|" + trait.value;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  const scores = new Map<string, number>();
  for (const item of items) {
    if (!item.traits.length) continue;
    let score = 0;
    for (const trait of item.traits) {
      const frequency = (counts.get(trait.type + "|" + trait.value) ?? 1) / total;
      score += 1 / frequency;
    }
    scores.set(item.id, score);
  }
  return scores;
}

/** Fills rarityRank on a set of items from one collection. */
export function withRarity(items: MarketItem[]): MarketItem[] {
  const scores = rarityScores(items);
  const ordered = [...scores.entries()].sort((a, b) => b[1] - a[1]);
  const ranks = new Map<string, number>();
  ordered.forEach(([id], index) => ranks.set(id, index + 1));
  return items.map((item) => ({ ...item, rarityRank: ranks.get(item.id) ?? null }));
}

/** Share of the collection holding a given trait, for the detail page. */
export function traitShare(items: MarketItem[], trait: Trait): number | null {
  if (!items.length) return null;
  const matching = items.filter((item) =>
    item.traits.some((t) => t.type === trait.type && t.value === trait.value)
  ).length;
  return (matching / items.length) * 100;
}
