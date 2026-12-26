// Structure for the PLUCO market data index.
//
// Reads PLUCO marketplace events from a Base RPC endpoint and writes
// listings, sales and minted tokens to Supabase. Run from the repo root:
//
//   BASE_RPC_URL=https://base-rpc.publicnode.com \
//   MARKETPLACE=0x0bbdc74bd7144a32f29196753fd7727995df8e3c \
//   SUPABASE_URL=... SUPABASE_SERVICE_KEY=... \
//   node scripts/market-index.mjs
//
// Without SUPABASE_* set it only prints what it found, so it can be run dry.

import { Interface, JsonRpcProvider, getAddress } from "ethers";
import { createClient } from "@supabase/supabase-js";

const MARKETPLACE_ABI = [
  "event Listed(uint256 indexed listingId, address indexed collection, uint256 indexed tokenId, address seller, uint256 price)",
  "event PriceUpdated(uint256 indexed listingId, uint256 price)",
  "event Delisted(uint256 indexed listingId)",
  "event Sold(uint256 indexed listingId, address indexed buyer, uint256 price, uint256 royalty, uint256 fee)",
];

const TRANSFER_ABI = ["event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)"];

const RPC_URL = process.env.BASE_RPC_URL ?? "https://base-rpc.publicnode.com";
const MARKETPLACE = getAddress(process.env.MARKETPLACE ?? "0x0bbdc74bd7144a32f29196753fd7727995df8e3c");
const FROM_BLOCK = Number(process.env.FROM_BLOCK ?? 0);
const BLOCK_WINDOW = Number(process.env.BLOCK_WINDOW ?? 5000);
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

const iface = new Interface(MARKETPLACE_ABI);
const transferIface = new Interface(TRANSFER_ABI);
const provider = new JsonRpcProvider(RPC_URL);

function db() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) return null;
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });
}

// One pass over the marketplace logs: listings and sales.
function readMarketplaceLogs(logs) {
  const listings = new Map(); // listingId -> row
  const sales = [];

  for (const log of logs) {
    let parsed;
    try {
      parsed = iface.parseLog(log);
    } catch {
      continue;
    }
    if (!parsed) continue;

    if (parsed.name === "Listed" || parsed.name === "PriceUpdated") {
      const id = parsed.args.listingId.toString();
      const prev = listings.get(id);
      listings.set(id, {
        listing_id: id,
        collection: prev?.collection ?? String(parsed.args.collection).toLowerCase(),
        token_id: prev?.token_id ?? parsed.args.tokenId.toString(),
        seller: prev?.seller ?? String(parsed.args.seller).toLowerCase(),
        price: parsed.args.price.toString(),
        active: true,
        updated_block: log.blockNumber,
      });
    } else if (parsed.name === "Delisted") {
      const id = parsed.args.listingId.toString();
      const prev = listings.get(id);
      if (prev) listings.set(id, { ...prev, active: false, updated_block: log.blockNumber });
    } else if (parsed.name === "Sold") {
      const id = parsed.args.listingId.toString();
      sales.push({
        listing_id: id,
        buyer: String(parsed.args.buyer).toLowerCase(),
        price: parsed.args.price.toString(),
        royalty: parsed.args.royalty.toString(),
        fee: parsed.args.fee.toString(),
        block_number: log.blockNumber,
        tx_hash: log.transactionHash,
        log_index: log.index ?? log.logIndex ?? 0,
      });
      const prev = listings.get(id);
      if (prev) listings.set(id, { ...prev, active: false, updated_block: log.blockNumber });
    }
  }
  return { listings: [...listings.values()], sales };
}

// Minted tokens per collection: ERC-721 Transfer from the zero address.
async function readMints(collection) {
  const latest = await provider.getBlockNumber();
  const rows = [];
  const topic = transferIface.getEvent("Transfer").topicHash;
  const zeroTopic = "0x" + "0".repeat(64);

  for (let from = FROM_BLOCK; from <= latest; from += BLOCK_WINDOW) {
    const to = Math.min(from + BLOCK_WINDOW - 1, latest);
    if (to <= from) continue;
    const logs = await provider.getLogs({
      address: collection,
      topics: [topic, zeroTopic],
      fromBlock: from,
      toBlock: to,
    });
    for (const log of logs) {
      const parsed = transferIface.parseLog(log);
      rows.push({ collection: collection.toLowerCase(), token_id: parsed.args.tokenId.toString() });
    }
  }
  return rows;
}

async function main() {
  const latest = await provider.getBlockNumber();
  const sales = [];
  const listingRows = new Map();

  for (let from = FROM_BLOCK; from <= latest; from += BLOCK_WINDOW) {
    const to = Math.min(from + BLOCK_WINDOW - 1, latest);
    if (to <= from) continue;
    const logs = await provider.getLogs({ address: MARKETPLACE, fromBlock: from, toBlock: to });
    const pass = readMarketplaceLogs(logs);
    for (const row of pass.listings) listingRows.set(row.listing_id, row);
    sales.push(...pass.sales);
  }

  const collection = process.env.COLLECTION; // optional: index mints for one collection
  const mints = collection ? await readMints(getAddress(collection)) : [];

  const client = db();
  console.log(`listings: ${listingRows.size}, sales: ${sales.length}, mints: ${mints.length}`);

  if (!client) {
    console.log("SUPABASE_* not set: dry run, nothing written.");
    return;
  }

  if (listingRows.size) {
    const { error } = await client.from("market_listings").upsert([...listingRows.values()]);
    if (error) throw error;
  }

  // Sales attach collection + token through their listing.
  if (sales.length) {
    const ids = [...new Set(sales.map((s) => s.listing_id))];
    const { data: known, error: readError } = await client
      .from("market_listings")
      .select("listing_id, collection, token_id")
      .in("listing_id", ids);
    if (readError) throw readError;
    const byId = new Map((known ?? []).map((l) => [String(l.listing_id), l]));
    const rows = sales
      .map((s) => {
        const l = byId.get(String(s.listing_id));
        return l ? { ...s, collection: l.collection, token_id: l.token_id } : null;
      })
      .filter(Boolean);
    if (rows.length) {
      const { error } = await client.from("market_sales").upsert(rows, { onConflict: "tx_hash,log_index" });
      if (error) throw error;
    }
  }

  if (mints.length) {
    const { error } = await client.from("market_tokens").upsert(mints, { onConflict: "collection,token_id" });
    if (error) throw error;
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
