"use client";

import { Contract } from "ethers";
import { readAllRegistry, getProvider } from "@/lib/onchain";
import type { MarketItem, Trait } from "./types";
import { resolveUri, safeImageUri } from "./uri";

const OWNERSHIP_ABI = [
  "function totalMinted() view returns (uint256)",
  "function ownerOf(uint256 tokenId) view returns (address)",
  "function balanceOf(address owner) view returns (uint256)",
  "function tokenOfOwnerByIndex(address owner,uint256 index) view returns (uint256)",
  "function tokenURI(uint256 tokenId) view returns (string)",
  "function name() view returns (string)",
];

const MAX_TOKENS_PER_COLLECTION = 2000;
const CONCURRENCY = 24;

type Metadata = { name: string | null; image: string | null; traits: Trait[] };

async function readMetadata(uri: string): Promise<Metadata> {
  const empty: Metadata = { name: null, image: null, traits: [] };
  const url = resolveUri(uri);
  if (!url) return empty;
  try {
    const response = await fetch(url, { cache: "force-cache" });
    if (!response.ok) return empty;
    const raw = await response.json() as Record<string, unknown>;
    const attributes = Array.isArray(raw.attributes) ? raw.attributes : [];
    const traits = attributes.flatMap((entry): Trait[] => {
      if (!entry || typeof entry !== "object") return [];
      const row = entry as Record<string, unknown>;
      if (typeof row.trait_type !== "string" || row.value === undefined || row.value === null) return [];
      return [{ type: row.trait_type, value: String(row.value) }];
    });
    return {
      name: typeof raw.name === "string" ? raw.name : null,
      image: typeof raw.image === "string" ? safeImageUri(raw.image) || null : null,
      traits,
    };
  } catch {
    return empty;
  }
}

async function mapConcurrent<T, R>(values: T[], limit: number, task: (value: T) => Promise<R>): Promise<R[]> {
  const output = new Array<R>(values.length);
  let cursor = 0;
  const workers = Array.from({ length: Math.min(limit, values.length) }, async () => {
    while (true) {
      const index = cursor++;
      if (index >= values.length) return;
      output[index] = await task(values[index]);
    }
  });
  await Promise.all(workers);
  return output;
}

export type OwnedItemsResult = {
  items: MarketItem[];
  scannedCollections: number;
  unsupportedCollections: number;
  partial: boolean;
  error: string | null;
};

/**
 * Enumerates tokens from PLUCO-registered contracts that expose totalMinted().
 * Each token's owner is verified against ownerOf() on Base; no marketplace
 * listing or browser cache is treated as proof of ownership.
 */
export async function readOwnedItems(address: string): Promise<OwnedItemsResult> {
  const registry = await readAllRegistry();
  if (!registry.configured || registry.error) {
    return { items: [], scannedCollections: 0, unsupportedCollections: 0, partial: false, error: registry.error ?? "The Base collection registry is not configured." };
  }

  const collections = registry.data;
  let unsupportedCollections = 0;
  let partial = false;
  const provider = getProvider();
  const items: MarketItem[] = [];

  for (const collection of collections) {
    const contract = new Contract(collection.address, OWNERSHIP_ABI, provider);
    let tokenIds: number[] = [];
    let enumerable = false;
    try {
      const balance = BigInt(await contract.balanceOf(address));
      if (balance > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error("Wallet NFT balance exceeds the supported range.");
      const count = Number(balance);
      if (count > MAX_TOKENS_PER_COLLECTION) partial = true;
      const bounded = Math.min(count, MAX_TOKENS_PER_COLLECTION);
      tokenIds = await mapConcurrent(Array.from({ length: bounded }, (_, index) => index), CONCURRENCY,
        async (index) => {
          const tokenId = BigInt(await contract.tokenOfOwnerByIndex(address, index));
          if (tokenId > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error("Token ID exceeds the supported portfolio range.");
          return Number(tokenId);
        });
      enumerable = true;
    } catch {
      // Many ERC-721 contracts do not implement ERC-721 Enumerable.
      // Fall back only when the collection exposes an explicit minted counter.
    }

    if (!enumerable) {
      let minted: number | null = null;
      try {
        const value = BigInt(await contract.totalMinted());
        if (value <= BigInt(Number.MAX_SAFE_INTEGER)) minted = Number(value);
      } catch { /* Generic ERC-721 contracts may not expose a minted counter. */ }
      if (minted !== null) {
        if (minted > MAX_TOKENS_PER_COLLECTION) partial = true;
        tokenIds = Array.from({ length: Math.min(minted, MAX_TOKENS_PER_COLLECTION) }, (_, index) => index + 1);
      } else {
        // Generic ERC-721 fallback: discover recent incoming Transfer events,
        // then verify current ownership through ownerOf. The bounded window
        // avoids unbounded RPC scans; older transfers are reported as partial.
        const latest = await provider.getBlockNumber();
        const first = Math.max(0, latest - 250_000);
        const transferTopic = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
        const recipientTopic = "0x" + address.toLowerCase().replace(/^0x/, "").padStart(64, "0");
        const discovered = new Set<number>();
        try {
          for (let from = first; from <= latest; from += 10_000) {
            const to = Math.min(latest, from + 9_999);
            const logs = await provider.getLogs({ address: collection.address, fromBlock: from, toBlock: to, topics: [transferTopic, null, recipientTopic] });
            for (const log of logs) {
              const rawId = BigInt(log.topics[3] ?? "0x0");
              if (rawId <= BigInt(Number.MAX_SAFE_INTEGER)) discovered.add(Number(rawId));
            }
          }
          tokenIds = Array.from(discovered);
          partial = true;
        } catch {
          unsupportedCollections++;
          partial = true;
          continue;
        }
      }
    }

    const owned = await mapConcurrent(tokenIds, CONCURRENCY, async (tokenId) => {
      try {
        if (!enumerable) {
          const owner = String(await contract.ownerOf(tokenId));
          if (owner.toLowerCase() !== address.toLowerCase()) return null;
        }
        const uri = String(await contract.tokenURI(tokenId));
        return { tokenId, uri };
      } catch {
        return null;
      }
    });

    const matches = owned.filter((entry): entry is { tokenId: number; uri: string } => entry !== null);
    const metadata = await Promise.all(matches.map((entry) => readMetadata(entry.uri)));
    matches.forEach((entry, index) => {
      const meta = metadata[index];
      items.push({
        id: collection.address.toLowerCase() + ":" + entry.tokenId,
        collectionKey: collection.address.toLowerCase(),
        collectionName: collection.name,
        category: collection.category.split(" · ")[0] || "Uncategorized",
        tokenId: entry.tokenId,
        name: meta.name ?? collection.name + " #" + entry.tokenId,
        image: meta.image,
        priceEth: null,
        priceWei: null,
        listingId: null,
        listingMarketplace: null,
        seller: null,
        traits: meta.traits,
        rarityRank: null,
        source: "chain",
      });
    });
  }

  return {
    items,
    scannedCollections: collections.length,
    unsupportedCollections,
    partial,
    error: null,
  };
}
