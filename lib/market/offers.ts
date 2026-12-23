import type { Offer } from "./types";

/**
 * A browser-local offer. Until the V2 offer book is deployed there is no
 * onchain bid ledger, so offers made in the interface live in this browser,
 * tied to the wallet that made them.
 */
export type LocalOffer = {
  id: string;
  /** Empty string means a collection-wide offer. */
  itemId: string;
  collectionKey: string;
  collectionName: string;
  tokenId: number | null;
  priceEth: number;
  from: string;
  /** Unix seconds. */
  at: number;
};

/** Storage key. The v2 name leaves the old un-attributed list alone. */
export const OFFERS_STORAGE_KEY = "pluco.offers.v2";

export const MAX_LOCAL_OFFERS = 200;
export const MAX_OFFER_ETH = 1_000_000;

/** The tiny slice of Web Storage the offer book needs. */
export type OfferStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

function cleanEth(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  if (value <= 0 || value > MAX_OFFER_ETH) return null;
  return Number(value.toFixed(4));
}

/** Parse a stored offer list, dropping every row that is not well formed. */
export function parseOffers(raw: string | null | undefined): LocalOffer[] {
  if (!raw) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  const offers: LocalOffer[] = [];
  for (const row of parsed) {
    if (!row || typeof row !== "object") continue;
    const value = row as Record<string, unknown>;
    const priceEth = cleanEth(value.priceEth);
    if (
      typeof value.id !== "string" ||
      !value.id ||
      typeof value.itemId !== "string" ||
      typeof value.collectionKey !== "string" ||
      !value.collectionKey ||
      typeof value.collectionName !== "string" ||
      typeof value.from !== "string" ||
      !value.from ||
      priceEth === null
    ) {
      continue;
    }
    const tokenId =
      typeof value.tokenId === "number" && Number.isInteger(value.tokenId) && value.tokenId >= 0
        ? value.tokenId
        : null;
    const at = typeof value.at === "number" && Number.isFinite(value.at) ? value.at : 0;
    offers.push({
      id: value.id,
      itemId: value.itemId,
      collectionKey: value.collectionKey,
      collectionName: value.collectionName,
      tokenId,
      priceEth,
      from: value.from,
      at,
    });
  }
  return offers.slice(-MAX_LOCAL_OFFERS);
}

export function loadOffers(storage: OfferStorage | null | undefined): LocalOffer[] {
  if (!storage) return [];
  try {
    return parseOffers(storage.getItem(OFFERS_STORAGE_KEY));
  } catch {
    return [];
  }
}

function saveOffers(storage: OfferStorage, offers: LocalOffer[]): void {
  try {
    storage.setItem(OFFERS_STORAGE_KEY, JSON.stringify(offers.slice(-MAX_LOCAL_OFFERS)));
  } catch {
    // Storage can be full or disabled; the caller still gets the new list.
  }
}

export type NewOffer = {
  itemId?: string;
  collectionKey: string;
  collectionName: string;
  tokenId?: number | null;
  priceEth: number;
  from: string;
  at?: number;
};

/**
 * Record an offer, replacing an earlier offer by the same wallet on the same
 * item or collection. Returns the full list, or null when the input is invalid.
 */
export function addOffer(storage: OfferStorage | null | undefined, input: NewOffer): LocalOffer[] | null {
  const priceEth = cleanEth(input.priceEth);
  const from = input.from.trim();
  if (priceEth === null || !from || !input.collectionKey) return null;
  const itemId = (input.itemId ?? "").trim();
  const at = Number.isFinite(input.at) ? Math.floor(input.at as number) : Math.floor(Date.now() / 1000);
  const offers = loadOffers(storage);
  const prior = offers.find(
    (offer) =>
      offer.from.toLowerCase() === from.toLowerCase() && offer.itemId === itemId && offer.collectionKey === input.collectionKey
  );
  const next = offers.filter(
    (offer) =>
      !(offer.from.toLowerCase() === from.toLowerCase() && offer.itemId === itemId && offer.collectionKey === input.collectionKey)
  );
  next.push({
    id: "local-" + itemId + "-" + from.toLowerCase() + "-" + at,
    itemId,
    collectionKey: input.collectionKey,
    collectionName: input.collectionName,
    tokenId: itemId && typeof input.tokenId === "number" ? input.tokenId : null,
    priceEth,
    from: prior ? prior.from : from,
    at,
  });
  const trimmed = next.slice(-MAX_LOCAL_OFFERS);
  if (storage) saveOffers(storage, trimmed);
  return trimmed;
}

/** Offers that count towards an item: its own bids plus collection-wide bids. */
export function offersForItem(offers: LocalOffer[], itemId: string, collectionKey: string): LocalOffer[] {
  return offers.filter(
    (offer) => offer.itemId === itemId || (offer.itemId === "" && offer.collectionKey === collectionKey)
  );
}

export function bestOffer(offers: LocalOffer[]): LocalOffer | null {
  if (!offers.length) return null;
  return offers.reduce((best, offer) => (offer.priceEth > best.priceEth ? offer : best));
}

export function offersBy(offers: LocalOffer[], from: string): LocalOffer[] {
  const address = from.toLowerCase();
  return offers.filter((offer) => offer.from.toLowerCase() === address);
}

/** Present a local offer in the same shape as the catalog's offers. */
export function asMarketOffer(offer: LocalOffer): Offer {
  return {
    id: offer.id,
    itemId: offer.itemId,
    collectionKey: offer.collectionKey,
    collectionName: offer.collectionName,
    tokenId: offer.tokenId,
    priceEth: offer.priceEth,
    from: offer.from,
    at: offer.at,
    expiresAt: null,
    source: "local",
  };
}
