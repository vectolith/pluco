"use client";

/**
 * Builds the marketplace catalog from Base mainnet.
 *
 * Registry page + active listings + ERC-721 metadata, joined by collection. The
 * catalog never invents a number: anything the contracts do not report (holder
 * counts, sale history, listing timestamps) stays null and renders as a dash.
 */

import { Contract } from "ethers";
import { ChainCollection, getProvider, readAllRegistry, readCollection, readListings } from "@/lib/onchain";
import { withRarity } from "./rarity";
import { isResolvableIpfs, resolveUri, safeImageUri } from "./uri";
import { ActivityEvent, CollectionSummary, MarketItem, Offer, Trait } from "./types";

type TokenMetadata = { name: string | null; image: string | null; traits: Trait[] };

async function readMetadata(uri: string): Promise<TokenMetadata> {
  const empty: TokenMetadata = { name: null, image: null, traits: [] };
  const url = resolveUri(uri);
  if (!url) return empty;
  if (uri.trim().startsWith("ipfs://") && !isResolvableIpfs(uri)) return empty;

  try {
    if (url.startsWith("data:application/json;base64,")) {
      const json = atob(url.slice(29));
      return parseMetadata(JSON.parse(json) as Record<string, unknown>);
    }
    if (url.startsWith("data:application/json,")) {
      return parseMetadata(JSON.parse(decodeURIComponent(url.slice(22))) as Record<string, unknown>);
    }
    const res = await fetch(url, { cache: "force-cache" });
    if (!res.ok) return empty;
    return parseMetadata((await res.json()) as Record<string, unknown>);
  } catch {
    return empty;
  }
}

function parseMetadata(raw: Record<string, unknown>): TokenMetadata {
  const name = typeof raw.name === "string" ? raw.name : null;
  const image = typeof raw.image === "string" ? safeImageUri(raw.image) || null : null;
  const attributes = Array.isArray(raw.attributes) ? raw.attributes : [];
  const traits: Trait[] = [];
  for (const attribute of attributes) {
    if (!attribute || typeof attribute !== "object") continue;
    const record = attribute as Record<string, unknown>;
    const type = typeof record.trait_type === "string" ? record.trait_type : null;
    const value = record.value;
    if (!type || value === undefined || value === null) continue;
    traits.push({ type, value: String(value) });
  }
  return { name, image, traits };
}

export type Catalog = {
  items: MarketItem[];
  collections: CollectionSummary[];
  activity: ActivityEvent[];
  offers: Offer[];
  chainItems: number;
  chainCollections: number;
  error: string | null;
};

function summarize(
  key: string,
  name: string,
  category: string,
  items: MarketItem[],
  address: string | null,
  artist: string | null,
  description: string,
  source: "chain",
  itemCount: number | null
): CollectionSummary {
  const prices = items.map((item) => item.priceEth).filter((p): p is number => p !== null);
  return {
    key,
    name,
    category,
    address,
    artist,
    floorEth: prices.length ? Math.min(...prices) : null,
    listedCount: prices.length,
    itemCount,
    ownerCount: null,
    source,
    description,
  };
}

/** Live catalog. Only registered collections and active listings read from Base are included. */
export async function loadCatalog(limit = 220): Promise<Catalog> {
  const [registryResult, listingsResult] = await Promise.all([readAllRegistry(), readListings(limit)]);
  const registry: ChainCollection[] = registryResult.data;
  const listings = listingsResult.data;

  if (!registry.length && !listings.length) {
    return {
      items: [],
      collections: [],
      activity: [],
      offers: [],
      chainItems: 0,
      chainCollections: 0,
      error: listingsResult.error ?? registryResult.error,
    };
  }

  const nameByAddress = new Map<string, ChainCollection>();
  for (const collection of registry) nameByAddress.set(collection.address.toLowerCase(), collection);

  const metadata = await Promise.all(listings.map((listing) => readMetadata(listing.tokenURI)));

  const byToken = new Map<string, MarketItem>();
  listings.forEach((listing, index) => {
    const key = listing.collection.toLowerCase();
    const id = key + ":" + listing.tokenId;
    const meta = metadata[index];
    const registered = nameByAddress.get(key);
    const existing = byToken.get(id);
    const price = Number(listing.priceEth);
    // A token can carry more than one listing; the market always shows the lowest.
    if (existing && existing.priceEth !== null && existing.priceEth <= price) return;
    byToken.set(id, {
      id,
      collectionKey: key,
      collectionName: registered?.name || listing.collectionName,
      category: (registered?.category || listing.category || "Uncategorized").split(" · ")[0],
      tokenId: listing.tokenId,
      name: meta.name ?? (registered?.name || listing.collectionName) + " #" + listing.tokenId,
      image: meta.image,
      priceEth: price,
      priceWei: listing.priceWei,
      listingId: listing.listingId,
      listingMarketplace: listing.marketplace,
      seller: listing.seller,
      traits: meta.traits,
      rarityRank: null,
      source: "chain",
    });
  });

  // Rarity is per collection: ranks computed across one collection mean nothing
  // when pooled with another.
  const groups = new Map<string, MarketItem[]>();
  for (const item of byToken.values()) {
    const bucket = groups.get(item.collectionKey) ?? [];
    bucket.push(item);
    groups.set(item.collectionKey, bucket);
  }
  const chainItems = [...groups.values()].flatMap((group) => withRarity(group));

  const chainCollections: CollectionSummary[] = registry.map((collection) => {
    const key = collection.address.toLowerCase();
    const owned = chainItems.filter((item) => item.collectionKey === key);
    return summarize(
      key,
      collection.name || key.slice(0, 8),
      (collection.category || "Uncategorized").split(" · ")[0],
      owned,
      collection.address,
      collection.artist,
      "Registered on Base through the PLUCO registry.",
      "chain",
      null
    );
  });

  // Collections that have listings but no registry row still belong in the grid.
  for (const [key, owned] of groups) {
    if (chainCollections.some((collection) => collection.key === key)) continue;
    chainCollections.push(
      summarize(key, owned[0].collectionName, owned[0].category, owned, key, null, "Unregistered contract with active listings.", "chain", null)
    );
  }

    return {
        items: chainItems,
        collections: chainCollections,
        activity: [],
        offers: [],
        chainItems: chainItems.length,
        chainCollections: chainCollections.length,
        error: registryResult.error ?? listingsResult.error,
      };
    }

    const ITEM_TOKEN_ABI = [
      "function ownerOf(uint256 tokenId) view returns (address)",
      "function tokenURI(uint256 tokenId) view returns (string)",
    ];

    /** Read one token straight from Base, so owned and unlisted tokens have a detail page too. */
    export async function loadItemById(id: string): Promise<MarketItem | null> {
      const match = /^(0x[a-fA-F0-9]{40}):(\d+)$/.exec(id.trim());
      if (!match) return null;
      const collectionKey = match[1].toLowerCase();
      const tokenId = Number(match[2]);
      if (!Number.isSafeInteger(tokenId)) return null;
      try {
        const token = new Contract(collectionKey, ITEM_TOKEN_ABI, getProvider());
        const owner = await token.ownerOf(tokenId);
        if (!owner) return null;
        const uri = String(await token.tokenURI(tokenId));
        const meta = uri ? await readMetadata(uri) : { name: null, image: null, traits: [] };
        const registered = (await readCollection(collectionKey)).data;
        const baseName = registered?.name || collectionKey.slice(0, 10) + "…";
        return {
          id: collectionKey + ":" + tokenId,
          collectionKey,
          collectionName: baseName,
          category: (registered?.category || "Uncategorized").split(" · ")[0],
          tokenId,
          name: meta.name ?? baseName + " #" + tokenId,
          image: meta.image,
          priceEth: null,
          priceWei: null,
          listingId: null,
          listingMarketplace: null,
          seller: null,
          traits: meta.traits,
          rarityRank: null,
          source: "chain",
        };
      } catch {
        return null;
      }
    }
