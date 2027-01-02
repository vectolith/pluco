"use client";

import { Contract, Interface, formatEther } from "ethers";
import { loadChainConfig } from "@/lib/chain-config";
import { getBaseProvider, withTimeout } from "@/lib/rpc";
import { withRpcRetry } from "@/lib/rpc-retry";
import { ActivityEvent } from "./types";
import { ACTIVITY_WINDOW_BLOCKS } from "./collection-stats";
import { marketplaceCacheKey } from "./indexer-core";
import { multicall } from "@/lib/onchain";
import { mapBounded } from "./format";
import {
  decodeListingTuple,
  decodeMarketplaceEvent,
  decodeOfferTuple,
  isEthPayment,
  marketplaceAbi,
  marketplaceEventTopics,
  paymentTokenInfo,
  type MarketplaceKind,
} from "@/lib/contracts";

const NAME_ABI = ["function name() view returns (string)"];
const iface = new Interface(NAME_ABI);
const WINDOW_SIZE = ACTIVITY_WINDOW_BLOCKS;

type ListingDetails = { seller: string; collection: string; tokenId: bigint; price: bigint; paymentToken: string };

export type MarketActivityPage = {
  events: ActivityEvent[];
  fromBlock: number;
  toBlock: number;
  deploymentBlock: number;
  latestBlock: number;
  /**
   * Marketplace logs in the scanned range that failed to decode or whose
   * listing/offer read failed. Non-zero means the retained events are not
   * the complete history of the range; the lifetime indexer persists the
   * count so totals downgrade to found-so-far instead of claiming lifetime.
   */
  decodeFailures: number;
  /** Identity of the marketplace contract set scanned (indexer-core key). */
  marketplaceKey: string;
};

// Shared in-flight + short-TTL cache: the activity page, alerts poll
// and stats hooks all read the same recent window, so concurrent
// callers share one log scan instead of each firing their own.
const ACTIVITY_CACHE_MS = 20_000;
let activityCache: { key: string; at: number; page: MarketActivityPage } | null = null;
let activityInFlight: { key: string; promise: Promise<MarketActivityPage> } | null = null;

export async function readMarketActivity(toBlock?: number): Promise<MarketActivityPage> {
  const key = String(toBlock ?? "latest");
  if (activityCache?.key === key && Date.now() - activityCache.at < ACTIVITY_CACHE_MS) {
    return activityCache.page;
  }
  if (activityInFlight?.key === key) return activityInFlight.promise;
  const promise = withTimeout(readMarketActivityInner(undefined, toBlock), 25_000, "Reading marketplace activity timed out. Retry in a moment.")
    .then((page) => {
      activityCache = { key, at: Date.now(), page };
      return page;
    })
    .finally(() => {
      if (activityInFlight?.promise === promise) activityInFlight = null;
    });
  activityInFlight = { key, promise };
  return promise;
}

// Deployment receipts are immutable: verify once per tx, reuse forever.
const deploymentBlockCache = new Map<string, Promise<number>>();
function deploymentBlock(tx: string, address: string): Promise<number> {
  const key = tx.toLowerCase() + ":" + address.toLowerCase();
  const cached = deploymentBlockCache.get(key);
  if (cached) return cached;
  const pending = getBaseProvider().getTransactionReceipt(tx).then((receipt) => {
    if (!receipt || receipt.status !== 1 || receipt.contractAddress?.toLowerCase() !== address.toLowerCase()) {
      throw new Error("A configured marketplace deployment transaction could not be verified against its contract address.");
    }
    return receipt.blockNumber;
  });
  deploymentBlockCache.set(key, pending);
  pending.catch(() => deploymentBlockCache.delete(key));
  return pending;
}

// Block timestamps and collection names are immutable per block/address;
// share them across scans (bounded so a long session cannot grow forever).
const blockTimeCache = new Map<number, Promise<number>>();
const collectionNameCache = new Map<string, Promise<string>>();
function boundedSet<K, V>(cache: Map<K, V>, key: K, value: V, cap = 500) {
  if (cache.size >= cap) cache.delete(cache.keys().next().value as K);
  cache.set(key, value);
}

/**
 * Read one explicit block range (indexer-lite backfill). Same decoding and
 * deployment verification as the recent window; the caller owns chunking
 * so free-RPC log-range limits are respected adaptively.
 */
export async function readMarketActivityRange(fromBlock: number, toBlock: number): Promise<MarketActivityPage> {
  return withTimeout(readMarketActivityInner(fromBlock, toBlock), 60_000, "Reading marketplace activity range timed out.");
}

type MarketplaceDeployment = { address: string; tx: string; kind: MarketplaceKind };

/** The marketplace contract set actually scanned: configured + verifiable. */
async function marketplaceDeployments(): Promise<MarketplaceDeployment[]> {
  const config = await loadChainConfig();
  const txFor = (address: string, kind: MarketplaceKind) => {
    if (kind === "unified") {
      return config.unifiedMarketplaceDeploymentTx ??
        (config.unifiedMarketplace?.toLowerCase() === config.marketplace.toLowerCase()
          ? config.marketplaceDeploymentTx
          : undefined);
    }
    return config.legacyMarketplace?.toLowerCase() === address.toLowerCase()
      ? config.legacyMarketplaceDeploymentTx ?? config.marketplaceDeploymentTx
      : config.marketplaceDeploymentTx;
  };
  return config.marketplaces
    .map((m) => ({ address: m.address, kind: m.kind, tx: txFor(m.address, m.kind) }))
    .filter((item): item is MarketplaceDeployment => Boolean(item.address && item.tx));
}

/**
 * Addresses of the marketplace set activity reads scan, so the lifetime
 * indexer can key its cache to exactly this set before reading it.
 */
export async function marketplaceAddresses(): Promise<string[]> {
  const deployments = await marketplaceDeployments();
  if (!deployments.length) throw new Error("Marketplace deployment details are not configured.");
  return deployments.map((d) => d.address);
}

/** Latest block + earliest marketplace deployment block, no log scan. */
export async function readMarketHead(): Promise<{ latestBlock: number; deploymentBlock: number }> {
  const deployments = await marketplaceDeployments();
  if (!deployments.length) throw new Error("Marketplace deployment details are not configured.");
  const provider = getBaseProvider();
  const [latestBlock, blocks] = await Promise.all([
    provider.getBlockNumber(),
    Promise.all(deployments.map((d) => deploymentBlock(d.tx, d.address))),
  ]);
  return { latestBlock, deploymentBlock: Math.min(...blocks) };
}

async function readMarketActivityInner(rangeFrom: number | undefined, toBlock?: number): Promise<MarketActivityPage> {
  const deployments = await marketplaceDeployments();
  if (!deployments.length) {
    throw new Error("Marketplace deployment details are not configured. No activity is inferred from current listings.");
  }

  const provider = getBaseProvider();
  const latestBlock = await withRpcRetry(() => provider.getBlockNumber());
  const end = Math.min(toBlock ?? latestBlock, latestBlock);
  function collectionName(address: string): Promise<string> {
    const key = address.toLowerCase();
    const cached = collectionNameCache.get(key);
    if (cached) return cached;
    const pending = new Contract(address, ["function name() view returns (string)"], provider).name()
      .then((name: string) => name || address.slice(0, 10) + "…")
      .catch(() => address.slice(0, 10) + "…");
    boundedSet(collectionNameCache, key, pending);
    return pending;
  }

  function blockTime(number: number): Promise<number> {
    const cached = blockTimeCache.get(number);
    if (cached) return cached;
    const pending = provider.getBlock(number).then((block) => block?.timestamp ?? 0).catch(() => 0);
    boundedSet(blockTimeCache, number, pending);
    return pending;
  }

  const pages = await Promise.all(deployments.map(async (deployment) => {
    const deployedAt = await deploymentBlock(deployment.tx, deployment.address);
    const fromBlock = Math.max(deployedAt, rangeFrom ?? end - WINDOW_SIZE + 1);
    if (fromBlock > end) {
      return { events: [] as { blockNumber: number; logIndex: number; event: ActivityEvent }[], fromBlock, deploymentBlock: deployedAt, decodeFailures: 0 };
    }

    const logs = await withRpcRetry(() => provider.getLogs({
      address: deployment.address,
      fromBlock,
      toBlock: end,
      topics: [marketplaceEventTopics(deployment.kind)],
    }));
    logs.sort((a, b) => a.blockNumber - b.blockNumber || a.index - b.index);
    // Inner reads (listing/offer rows, collection names) batch through
    // Multicall3 instead of one eth_call per event; block timestamps
    // dedupe per block and read with bounded concurrency. Decode /
    // read failures are counted exactly as before, per event.
    let decodeFailures = 0;
    type Parsed = {
      log: (typeof logs)[number];
      name: string;
      listingId: string;
      collection: string | null;
      tokenId: bigint | null;
      seller: string | null;
      buyer: string | null;
      price: bigint | null;
      royalty: bigint | null;
      fee: bigint | null;
      kind: ActivityEvent["kind"] | null;
      paymentToken: string;
    };
    const parsedRows: Parsed[] = [];
    for (const log of logs) {
      const decoded = decodeMarketplaceEvent({ topics: [...log.topics], data: log.data });
      if (!decoded || decoded.kind !== deployment.kind) { decodeFailures += 1; continue; }
      const row: Parsed = {
        log, name: decoded.name,
        listingId: (decoded.listingId ?? decoded.offerId ?? 0n).toString(),
        collection: decoded.collection, tokenId: decoded.tokenId,
        seller: decoded.seller ?? decoded.bidder, buyer: decoded.buyer,
        price: decoded.price, royalty: decoded.royalty, fee: decoded.fee,
        kind: null, paymentToken: decoded.paymentToken,
      };
      if (row.name === "Listed") row.kind = "list";
      else if (row.name === "OfferMade") row.kind = "offer";
      else if (row.name === "OfferAccepted" || row.name === "Sold") row.kind = "sale";
      else if (row.name === "PriceUpdated") row.kind = "update";
      else if (row.name === "Delisted") row.kind = "cancel";
      else { decodeFailures += 1; continue; }
      parsedRows.push(row);
    }

    const listingIds = [...new Set(parsedRows
      .filter((row) => row.name === "PriceUpdated" || row.name === "Delisted" || row.name === "Sold")
      .map((row) => row.listingId))];
    const offerIds = [...new Set(parsedRows
      .filter((row) => row.name === "OfferAccepted")
      .map((row) => row.listingId))];
    const marketIface = new Interface([...marketplaceAbi(deployment.kind)]);
    const [listingRows, offerRows] = await Promise.all([
      multicall(listingIds.map((id) => ({
        target: deployment.address, iface: marketIface, fragment: "listings", args: [BigInt(id)],
      }))),
      deployment.kind === "unified"
        ? multicall(offerIds.map((id) => ({
            target: deployment.address, iface: marketIface, fragment: "offers", args: [BigInt(id)],
          })))
        : Promise.resolve(offerIds.map(() => null)),
    ]);
    const listingById = new Map<string, ListingDetails | null>(listingIds.map((id, i) => {
      const decoded = decodeListingTuple(listingRows[i]);
      return [id, decoded ? {
        seller: decoded.seller, collection: decoded.collection,
        tokenId: decoded.tokenId, price: decoded.price, paymentToken: decoded.paymentToken,
      } : null];
    }));
    const offerById = new Map(offerIds.map((id, i) => [id, offerRows[i]]));

    const resolved: Parsed[] = [];
    for (const row of parsedRows) {
      if (row.name === "OfferAccepted") {
        const offer = decodeOfferTuple(offerById.get(row.listingId));
        if (!offer) { decodeFailures += 1; continue; }
        row.buyer = offer.bidder;
        row.collection = offer.collection;
        row.tokenId = offer.tokenId;
        row.paymentToken = offer.paymentToken;
      } else if (row.collection === null) {
        const listing = listingById.get(row.listingId);
        if (!listing) { decodeFailures += 1; continue; }
        row.collection = listing.collection;
        row.tokenId = listing.tokenId;
        row.seller = listing.seller;
        row.paymentToken = listing.paymentToken;
        if (row.name === "Delisted") row.price = listing.price;
      }
      resolved.push(row);
    }

    const collections = [...new Set(resolved.map((row) => row.collection!.toLowerCase()))];
    const uncachedNames = collections.filter((address) => !collectionNameCache.has(address));
    if (uncachedNames.length) {
      const nameRows = await multicall(uncachedNames.map((address) => ({
        target: address, iface, fragment: "name", args: [],
      })));
      uncachedNames.forEach((address, i) => {
        const raw = nameRows[i]?.[0];
        const label = typeof raw === "string" && raw ? raw : address.slice(0, 10) + "…";
        boundedSet(collectionNameCache, address, Promise.resolve(label));
      });
    }
    const nameByCollection = new Map(await Promise.all(
      collections.map(async (address) => [address, await collectionName(address)] as const)
    ));
    const blockNumbers = [...new Set(resolved.map((row) => row.log.blockNumber))];
    const timeByBlock = new Map(await mapBounded(blockNumbers, 8, async (number) =>
      [number, await blockTime(number)] as const
    ));

    const events = resolved.map((row) => {
      const timestamp = timeByBlock.get(row.log.blockNumber) ?? 0;
      return {
        blockNumber: row.log.blockNumber,
        logIndex: row.log.index,
        event: {
          id: row.log.transactionHash + ":" + row.log.index,
          kind: row.kind!,
          itemId: row.collection!.toLowerCase() + ":" + row.tokenId!.toString(),
          collectionName: nameByCollection.get(row.collection!.toLowerCase()) ?? row.collection!.slice(0, 10) + "…",
          tokenId: row.tokenId!.toString(),
          // ETH-denominated fields only for ETH events; USDC events carry
          // the exact raw amount + payment token, never a fake ETH price.
          priceEth: isEthPayment(row.paymentToken) ? Number(formatEther(row.price!)) : null,
          feeEth: row.fee === null || !isEthPayment(row.paymentToken) ? null : Number(formatEther(row.fee)),
          royaltyEth: row.royalty === null || !isEthPayment(row.paymentToken) ? null : Number(formatEther(row.royalty)),
          paymentToken: row.paymentToken,
          priceAmount: row.price!.toString(),
          paymentSymbol: paymentTokenInfo(row.paymentToken).symbol,
          from: row.seller!,
          to: row.buyer,
          at: timestamp || null,
          source: "chain" as const,
        },
      };
    });

    return {
      events,
      fromBlock,
      deploymentBlock: deployedAt,
      decodeFailures,
    };
  }));

  return {
    // Newest first by block, then log index within the block — the exact
    // onchain order, not the coarser block timestamp.
    events: pages
      .flatMap((page) => page.events)
      .sort((a, b) => b.blockNumber - a.blockNumber || b.logIndex - a.logIndex)
      .map((row) => row.event),
    fromBlock: Math.min(...pages.map((page) => page.fromBlock)),
    toBlock: end,
    deploymentBlock: Math.min(...pages.map((page) => page.deploymentBlock)),
    latestBlock,
    decodeFailures: pages.reduce((sum, page) => sum + page.decodeFailures, 0),
    marketplaceKey: marketplaceCacheKey(deployments.map((d) => d.address)),
  };
}
