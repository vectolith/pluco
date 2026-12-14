import { collections } from "@/lib/data";
import { withRarity } from "./rarity";
import { ActivityEvent, CollectionSummary, MarketItem, Trait } from "./types";

/**
 * Curated demo inventory.
 *
 * The product has to be inspectable before a collection is registered on Base,
 * so each curated collection gets a deterministic set of pieces here. Every row
 * is tagged source: "demo" and the interface says so — nothing in this file is
 * presented as chain data.
 */

function hash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic 0..1 stream per collection, so the grid never reshuffles between renders. */
function stream(seed: string): () => number {
  let state = hash(seed) || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

const TRAIT_SETS: Record<string, { type: string; values: string[] }[]> = {
  default: [
    { type: "Palette", values: ["Obsidian", "Ember", "Ivory", "Static", "Verdigris"] },
    { type: "Form", values: ["Column", "Arc", "Shard", "Loop", "Portal"] },
    { type: "Finish", values: ["Matte", "Polished", "Etched"] },
    { type: "Edition", values: ["Aurora", "Genesis", "Standard"] },
  ],
  Photography: [
    { type: "Light", values: ["Neon", "Dusk", "Fluorescent", "Haze"] },
    { type: "Frame", values: ["Square", "Panorama", "Portrait"] },
    { type: "Series", values: ["Archive", "Field", "Night"] },
  ],
  Music: [
    { type: "Format", values: ["Stem", "Master", "Session"] },
    { type: "Mood", values: ["Low", "Lucid", "Hollow", "Bright"] },
    { type: "Length", values: ["Under 3m", "3–6m", "Extended"] },
  ],
  Membership: [
    { type: "Tier", values: ["Founder", "Steward", "Guest"] },
    { type: "Access", values: ["Studio", "Room", "Archive"] },
  ],
};

function traitsFor(category: string, next: () => number): Trait[] {
  const set = TRAIT_SETS[category] ?? TRAIT_SETS.default;
  return set
    .map((group) => ({
      type: group.type,
      value: group.values[Math.floor(next() * group.values.length)],
    }))
    .filter(() => next() > 0.14);
}

const DEMO_SUPPLY = 12;

export function demoItems(): MarketItem[] {
  const byCollection: MarketItem[] = [];

  for (const collection of collections) {
    if (collection.image) continue; // AERYN is real on Base; chain reads own it.
    const next = stream(collection.slug);
    const base = 0.02 + next() * 0.9;
    const items: MarketItem[] = [];

    for (let tokenId = 1; tokenId <= DEMO_SUPPLY; tokenId += 1) {
      const roll = next();
      const listed = roll > 0.28;
      const price = listed ? Number((base * (0.65 + next() * 2.6)).toFixed(4)) : null;
      const traits = traitsFor(collection.category, next);
      items.push({
        id: collection.slug + ":" + tokenId,
        collectionKey: collection.slug,
        collectionName: collection.name,
        category: collection.category.split(" · ")[0],
        tokenId,
        name: collection.name + " #" + tokenId,
        image: null,
        priceEth: price,
        listingId: null,
        seller: listed ? "0x" + hash(collection.slug + tokenId).toString(16).padStart(8, "0") + "demo" : null,
        traits,
        rarityRank: null,
        listedAt: listed ? Math.floor(Date.now() / 1000) - Math.floor(next() * 60 * 60 * 24 * 30) : null,
        source: "demo",
      });
    }

    byCollection.push(...withRarity(items));
  }

  return byCollection;
}

export function demoCollections(items: MarketItem[]): CollectionSummary[] {
  return collections
    .filter((collection) => !collection.image)
    .map((collection) => {
      const owned = items.filter((item) => item.collectionKey === collection.slug);
      const prices = owned.map((item) => item.priceEth).filter((p): p is number => p !== null);
      return {
        key: collection.slug,
        name: collection.name,
        category: collection.category,
        address: null,
        artist: collection.creator,
        floorEth: prices.length ? Math.min(...prices) : null,
        listedCount: prices.length,
        itemCount: owned.length,
        ownerCount: null,
        source: "demo" as const,
        description: collection.description,
      };
    });
}

export function demoActivity(items: MarketItem[]): ActivityEvent[] {
  return items
    .filter((item) => item.priceEth !== null)
    .map((item) => ({
      id: "demo-list-" + item.id,
      kind: "list" as const,
      itemId: item.id,
      collectionName: item.collectionName,
      tokenId: item.tokenId,
      priceEth: item.priceEth,
      from: item.seller,
      to: null,
      at: item.listedAt,
      source: "demo" as const,
    }))
    .sort((a, b) => (b.at ?? 0) - (a.at ?? 0));
}
