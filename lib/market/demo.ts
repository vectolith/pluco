import { collections } from "@/lib/data";
import { withRarity } from "./rarity";
import { ActivityEvent, CollectionSummary, MarketItem, Offer, Trait } from "./types";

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
        priceWei: null,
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

/** Price history for a demo collection: a short deterministic walk ending at the floor. */
function priceHistory(seed: string, floor: number): { t: number; p: number }[] {
  const next = stream(seed + ":history");
  const now = Math.floor(Date.now() / 1000);
  const points: { t: number; p: number }[] = [];
  let price = floor;
  for (let i = 0; i < 30; i += 1) {
    points.push({ t: now - i * 86400, p: Number(price.toFixed(4)) });
    price = Math.max(0.0001, price / (1 + (next() - 0.48) * 0.18));
  }
  return points.reverse();
}

export function demoCollections(items: MarketItem[]): CollectionSummary[] {
  const sales = demoActivity(items).filter((event) => event.kind === "sale");
  return collections
    .filter((collection) => !collection.image)
    .map((collection) => {
      const owned = items.filter((item) => item.collectionKey === collection.slug);
      const prices = owned.map((item) => item.priceEth).filter((p): p is number => p !== null);
      const floor = prices.length ? Math.min(...prices) : null;
      const next = stream(collection.slug + ":stats");
      const history = floor === null ? [] : priceHistory(collection.slug, floor);
      const first = history[0]?.p ?? null;
      const change = floor !== null && first ? ((floor - first) / first) * 100 : null;
      const volume = sales
        .filter((event) => event.itemId.startsWith(collection.slug + ":"))
        .reduce((sum, event) => sum + (event.priceEth ?? 0), 0);
      const offers = demoOffers(items).filter((offer) => offer.collectionKey === collection.slug);
      return {
        key: collection.slug,
        name: collection.name,
        category: collection.category,
        address: null,
        artist: collection.creator,
        floorEth: floor,
        listedCount: prices.length,
        itemCount: owned.length,
        ownerCount: Math.floor(180 + next() * 2400),
        source: "demo" as const,
        description: collection.description,
        volumeEth: Number(volume.toFixed(4)),
        floorChange7d: change === null ? null : Number(change.toFixed(1)),
        topOfferEth: offers.length ? Math.max(...offers.map((offer) => offer.priceEth)) : null,
        priceHistory: history,
      };
    });
}

export function demoActivity(items: MarketItem[]): ActivityEvent[] {
  const lists: ActivityEvent[] = items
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
    }));

  // Deterministic sales history so volume, floors and charts have something to sum.
  const sales: ActivityEvent[] = [];
  const now = Math.floor(Date.now() / 1000);
  for (const item of items) {
    if (item.priceEth === null) continue;
    const next = stream(item.id + ":sales");
    const count = next() > 0.72 ? 1 : next() > 0.35 ? 2 : 0;
    for (let n = 0; n < count; n += 1) {
      const soldAt = now - Math.floor(next() * 60 * 60 * 24 * 30);
      const soldFor = Number((item.priceEth * (0.8 + next() * 0.7)).toFixed(4));
      const buyer = "0x" + hash(item.id + "buyer" + n).toString(16).padStart(8, "0") + "demo";
      sales.push({
        id: "demo-sale-" + item.id + "-" + n,
        kind: "sale",
        itemId: item.id,
        collectionName: item.collectionName,
        tokenId: item.tokenId,
        priceEth: soldFor,
        from: item.seller,
        to: buyer,
        at: soldAt,
        source: "demo",
      });
    }
  }

  const offerEvents: ActivityEvent[] = demoOffers(items).map((offer) => ({
    id: "demo-offer-event-" + offer.id,
    kind: "offer" as const,
    itemId: offer.itemId || offer.collectionKey + ":0",
    collectionName: offer.collectionName,
    tokenId: offer.tokenId ?? 0,
    priceEth: offer.priceEth,
    from: offer.from,
    to: null,
    at: offer.at,
    source: "demo" as const,
  }));

  return [...lists, ...sales, ...offerEvents].sort((a, b) => (b.at ?? 0) - (a.at ?? 0));
}

export function demoOffers(items: MarketItem[]): Offer[] {
  const byCollection = new Map<string, MarketItem[]>();
  for (const item of items) {
    const bucket = byCollection.get(item.collectionKey) ?? [];
    bucket.push(item);
    byCollection.set(item.collectionKey, bucket);
  }
  const offers: Offer[] = [];
  const now = Math.floor(Date.now() / 1000);

  for (const [key, group] of byCollection) {
    const next = stream(key + ":offers");
    const listed = group.filter((item) => item.priceEth !== null);
    if (!listed.length) continue;
    const floor = Math.min(...listed.map((item) => item.priceEth as number));

    // One collection-wide bid, the way OpenSea shows a collection offer.
    const bidder = "0x" + hash(key + "bids").toString(16).padStart(8, "0") + "demo";
    offers.push({
      id: "demo-collection-offer-" + key,
      itemId: "",
      collectionKey: key,
      collectionName: listed[0].collectionName,
      tokenId: null,
      priceEth: Number((floor * (0.78 + next() * 0.12)).toFixed(4)),
      from: bidder,
      at: now - Math.floor(next() * 3600 * 24 * 3),
      expiresAt: now + Math.floor(next() * 86400 * 7),
      source: "demo",
    });

    for (const item of listed) {
      if (next() > 0.45) continue;
      offers.push({
        id: "demo-offer-" + item.id,
        itemId: item.id,
        collectionKey: key,
        collectionName: item.collectionName,
        tokenId: item.tokenId,
        priceEth: Number((item.priceEth! * (0.6 + next() * 0.3)).toFixed(4)),
        from: "0x" + hash(item.id + "bid").toString(16).padStart(8, "0") + "demo",
        at: now - Math.floor(next() * 3600 * 24 * 2),
        expiresAt: now + Math.floor(next() * 86400 * 7),
        source: "demo",
      });
    }
  }
  return offers;
}
