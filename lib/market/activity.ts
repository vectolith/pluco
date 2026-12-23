"use client";

import { Contract, Interface, JsonRpcProvider, formatEther } from "ethers";
import { loadChainConfig, BASE_MAINNET } from "@/lib/chain-config";
import { ActivityEvent } from "./types";

const ABI = [
  "event Listed(uint256 indexed listingId,address indexed collection,uint256 indexed tokenId,address seller,uint256 price)",
  "event PriceUpdated(uint256 indexed listingId,uint256 price)",
  "event Delisted(uint256 indexed listingId)",
  "event Sold(uint256 indexed listingId,address indexed buyer,uint256 price,uint256 royalty,uint256 fee)",
  "function listings(uint256 listingId) view returns (address seller,address collection,uint256 tokenId,uint256 price,bool active)",
  "function name() view returns (string)",
];

const iface = new Interface(ABI);
const TOPICS = ["Listed", "PriceUpdated", "Delisted", "Sold"].map((name) => iface.getEvent(name)!.topicHash);
const WINDOW_SIZE = 2000;

type ListingDetails = { seller: string; collection: string; tokenId: bigint; price: bigint };

export type MarketActivityPage = {
  events: ActivityEvent[];
  fromBlock: number;
  toBlock: number;
  deploymentBlock: number;
  latestBlock: number;
};

export async function readMarketActivity(toBlock?: number): Promise<MarketActivityPage> {
  const config = await loadChainConfig();
  if (!config.marketplace || !config.marketplaceDeploymentTx) {
    throw new Error("Marketplace deployment details are not configured. No activity is inferred from current listings.");
  }

  const provider = new JsonRpcProvider("https://mainnet.base.org", BASE_MAINNET);
  const receipt = await provider.getTransactionReceipt(config.marketplaceDeploymentTx);
  if (!receipt || receipt.status !== 1 || receipt.contractAddress?.toLowerCase() !== config.marketplace.toLowerCase()) {
    throw new Error("The configured marketplace deployment transaction could not be verified against its contract address.");
  }

  const latestBlock = await provider.getBlockNumber();
  const end = Math.min(toBlock ?? latestBlock, latestBlock);
  const fromBlock = Math.max(receipt.blockNumber, end - WINDOW_SIZE + 1);
  if (fromBlock > end) {
    return { events: [], fromBlock, toBlock: end, deploymentBlock: receipt.blockNumber, latestBlock };
  }

  const logs = await provider.getLogs({
    address: config.marketplace,
    fromBlock,
    toBlock: end,
    topics: [TOPICS],
  });
  logs.sort((a, b) => a.blockNumber - b.blockNumber || a.index - b.index);

  const listingContract = new Contract(config.marketplace, ABI, provider);
  const listingCache = new Map<string, Promise<ListingDetails>>();
  const nameCache = new Map<string, Promise<string>>();
  const blockCache = new Map<number, Promise<number>>();

  function getListing(id: string): Promise<ListingDetails> {
    const cached = listingCache.get(id);
    if (cached) return cached;
    const pending = listingContract.listings(BigInt(id)).then((row) => ({
      seller: String(row[0]),
      collection: String(row[1]),
      tokenId: BigInt(row[2]),
      price: BigInt(row[3]),
    }));
    listingCache.set(id, pending);
    return pending;
  }

  function collectionName(address: string): Promise<string> {
    const key = address.toLowerCase();
    const cached = nameCache.get(key);
    if (cached) return cached;
    const pending = new Contract(address, ["function name() view returns (string)"], provider).name()
      .then((name: string) => name || address.slice(0, 10) + "…")
      .catch(() => address.slice(0, 10) + "…");
    nameCache.set(key, pending);
    return pending;
  }

  function blockTime(number: number): Promise<number> {
    const cached = blockCache.get(number);
    if (cached) return cached;
    const pending = provider.getBlock(number).then((block) => block?.timestamp ?? 0);
    blockCache.set(number, pending);
    return pending;
  }

  const events = await Promise.all(logs.map(async (log): Promise<ActivityEvent | null> => {
    const parsed = iface.parseLog({ topics: [...log.topics], data: log.data });
    if (!parsed) return null;
    const name = parsed.name;
    let listingId: string;
    let collection: string;
    let tokenId: bigint;
    let seller: string;
    let buyer: string | null = null;
    let price: bigint;
    let kind: ActivityEvent["kind"];

    if (name === "Listed") {
      listingId = BigInt(parsed.args[0]).toString();
      collection = String(parsed.args[1]);
      tokenId = BigInt(parsed.args[2]);
      seller = String(parsed.args[3]);
      price = BigInt(parsed.args[4]);
      kind = "list";
    } else {
      listingId = BigInt(parsed.args[0]).toString();
      const listing = await getListing(listingId);
      collection = listing.collection;
      tokenId = listing.tokenId;
      seller = listing.seller;
      if (name === "PriceUpdated") {
        price = BigInt(parsed.args[1]);
        kind = "update";
      } else if (name === "Delisted") {
        price = listing.price;
        kind = "cancel";
      } else if (name === "Sold") {
        buyer = String(parsed.args[1]);
        price = BigInt(parsed.args[2]);
        kind = "sale";
      } else {
        return null;
      }
    }

    const [nameLabel, timestamp] = await Promise.all([
      collectionName(collection),
      blockTime(log.blockNumber),
    ]);
    return {
      id: log.transactionHash + ":" + log.index,
      kind,
      itemId: collection.toLowerCase() + ":" + tokenId.toString(),
      collectionName: nameLabel,
      tokenId: tokenId.toString(),
      priceEth: Number(formatEther(price)),
      from: seller,
      to: buyer,
      at: timestamp || null,
      source: "chain",
    };
  }));

  return {
    events: events.filter((event): event is ActivityEvent => event !== null).sort((a, b) => (b.at ?? 0) - (a.at ?? 0)),
    fromBlock,
    toBlock: end,
    deploymentBlock: receipt.blockNumber,
    latestBlock,
  };
}
