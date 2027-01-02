"use client";

import { useEffect, useState } from "react";
import { Contract, getAddress, Interface, toBeHex, zeroPadValue, ZeroAddress } from "ethers";
import { ArrowRight, ExternalLink, History, Loader2, TriangleAlert, UserX, Wallet } from "lucide-react";
import { ACTIVITY_KIND_ICONS } from "@/components/ui/market-icons";
import { loadChainConfig } from "@/lib/chain-config";
import { explainRpcError, getBaseProvider } from "@/lib/rpc";
import { withRpcRetry } from "@/lib/rpc-retry";

const ABI = [
  "event Transfer(address indexed from,address indexed to,uint256 indexed tokenId)",
  "function ownerOf(uint256 tokenId) view returns (address)",
];
const transferInterface = new Interface(ABI);
const TRANSFER_TOPIC = transferInterface.getEvent("Transfer")!.topicHash;
const WINDOW_SIZE = 2000;

// Block timestamps dedupe + cache across events/pages: one read per
// block, never one per log.
const blockTimeCache = new Map<number, Promise<number>>();
function blockTimestamp(provider: ReturnType<typeof getBaseProvider>, blockNumber: number): Promise<number> {
  const cached = blockTimeCache.get(blockNumber);
  if (cached) return cached;
  const pending = withRpcRetry(() => provider.getBlock(blockNumber))
    .then((block) => block?.timestamp ?? 0)
    .catch(() => 0);
  if (blockTimeCache.size > 512) blockTimeCache.clear();
  blockTimeCache.set(blockNumber, pending);
  return pending;
}

type TransferEvent = {
  id: string;
  kind: "Minted" | "Transferred" | "Burned";
  from: string;
  to: string;
  transactionHash: string;
  blockNumber: number;
  timestamp: number;
};

type OwnershipResult = {
  owner: string | null;
  events: TransferEvent[];
  historyAvailable: boolean;
  fromBlock: number;
  toBlock: number;
  deploymentBlock: number;
};

async function readOwnership(collection: string, tokenId: string, toBlock?: number): Promise<OwnershipResult> {
  const config = await loadChainConfig();
  const provider = getBaseProvider();
  const token = new Contract(collection, ABI, provider);
  let owner: string | null = null;
  try {
    owner = getAddress(String(await token.ownerOf(BigInt(tokenId))));
  } catch {
    owner = null;
  }

  if (
    !config.originalsDeploymentTx ||
    collection.toLowerCase() !== config.originals.toLowerCase()
  ) {
    return { owner, events: [], historyAvailable: false, fromBlock: 0, toBlock: 0, deploymentBlock: 0 };
  }

  const deploymentTx = config.originalsDeploymentTx;
  const receipt = await withRpcRetry(() => provider.getTransactionReceipt(deploymentTx));
  if (!receipt || receipt.status !== 1 || receipt.contractAddress?.toLowerCase() !== collection.toLowerCase()) {
    throw new Error("The PLUCO Originals deployment transaction does not match this collection address.");
  }

  const latest = await withRpcRetry(() => provider.getBlockNumber());
  const end = Math.min(toBlock ?? latest, latest);
  const from = Math.max(receipt.blockNumber, end - WINDOW_SIZE + 1);
  if (from > end) {
    return { owner, events: [], historyAvailable: true, fromBlock: from, toBlock: end, deploymentBlock: receipt.blockNumber };
  }

  const tokenTopic = zeroPadValue(toBeHex(BigInt(tokenId)), 32);
  const logs = await withRpcRetry(() => provider.getLogs({
    address: collection,
    fromBlock: from,
    toBlock: end,
    topics: [TRANSFER_TOPIC, null, null, tokenTopic],
  }));
  const events = await Promise.all(logs.map(async (log): Promise<TransferEvent> => {
    const parsed = transferInterface.parseLog({ topics: [...log.topics], data: log.data });
    if (!parsed) throw new Error("Could not decode an ERC-721 Transfer event.");
    const sender = getAddress("0x" + String(log.topics[1]).slice(-40));
    const recipient = getAddress("0x" + String(log.topics[2]).slice(-40));
    const timestamp = await blockTimestamp(provider, log.blockNumber);
    return {
      id: log.transactionHash + ":" + log.index,
      kind: sender === ZeroAddress ? "Minted" : recipient === ZeroAddress ? "Burned" : "Transferred",
      from: sender,
      to: recipient,
      transactionHash: log.transactionHash,
      blockNumber: log.blockNumber,
      timestamp,
    };
  }));
  events.sort((a, b) => b.blockNumber - a.blockNumber);
  return {
    owner,
    events,
    historyAvailable: true,
    fromBlock: from,
    toBlock: end,
    deploymentBlock: receipt.blockNumber,
  };
}

const ownershipCache = new Map<string, { at: number; result: OwnershipResult }>();

export function OwnershipHistory({ collection, tokenId }: { collection: string; tokenId: string | number }) {
  const [state, setState] = useState<OwnershipResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [olderLoading, setOlderLoading] = useState(false);
  const [error, setError] = useState("");
  const [nonce, setNonce] = useState(0);
  const token = String(tokenId);

  useEffect(() => {
    let live = true;
    const cacheKey = collection.toLowerCase() + ":" + token;
    const cached = ownershipCache.get(cacheKey);
    if (cached && Date.now() - cached.at < 60_000 && nonce === 0) {
      queueMicrotask(() => { if (live) { setState(cached.result); setError(""); setLoading(false); } });
      return () => { live = false; };
    }
    queueMicrotask(() => { if (live) setLoading(true); });
    void readOwnership(collection, token).then((result) => {
      ownershipCache.set(cacheKey, { at: Date.now(), result });
      if (!live) return;
      setState(result);
      setError("");
    }).catch((cause: unknown) => {
      if (live) setError(explainRpcError(cause));
    }).finally(() => {
      if (live) setLoading(false);
    });
    return () => { live = false; };
  }, [collection, token, nonce]);

  async function loadOlder() {
    if (!state?.historyAvailable || state.fromBlock <= state.deploymentBlock) return;
    setOlderLoading(true);
    setError("");
    try {
      const older = await readOwnership(collection, token, state.fromBlock - 1);
      setState((current) => current ? {
        ...older,
        toBlock: current.toBlock,
        events: [...current.events, ...older.events].filter((event, index, all) => all.findIndex((item) => item.id === event.id) === index)
          .sort((a, b) => b.blockNumber - a.blockNumber),
      } : older);
    } catch (cause) {
      setError(explainRpcError(cause));
    } finally {
      setOlderLoading(false);
    }
  }

  return (
    <section className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <h2 className="flex items-center gap-2 text-[15px] font-medium"><History size={16} aria-hidden="true" className="text-mute" />Ownership</h2>
        {state?.owner ? <a href={"https://basescan.org/address/" + state.owner} target="_blank" rel="noreferrer" className="inline-flex min-h-11 max-w-full items-center gap-1.5 break-all font-mono text-[11px] text-body underline underline-offset-4"><Wallet size={14} aria-hidden="true" />{state.owner} <ExternalLink size={14} aria-hidden="true" /></a> : null}
      </div>
      {loading ? <p className="mt-4 flex items-center gap-2 text-xs text-faint"><Loader2 size={14} aria-hidden="true" className="animate-spin" /> Reading ownerOf and transfer logs…</p> : null}
      {error ? (
        <p role="alert" className="mt-4 flex flex-wrap items-center gap-2 text-xs text-mute">
          <TriangleAlert size={14} aria-hidden="true" className="shrink-0" />{error}
          <button type="button" onClick={() => setNonce((n) => n + 1)} className="inline-flex min-h-11 items-center rounded-full border border-line px-3 text-[11px] text-paper">Retry</button>
        </p>
      ) : null}
      {!loading && !error && !state?.owner ? <p className="mt-4 flex items-start gap-2 text-xs text-mute"><UserX size={14} aria-hidden="true" className="mt-0.5 shrink-0" /><span>Current owner is unavailable. The token may not exist, may have been burned, or the collection may not expose ERC-721 ownerOf.</span></p> : null}
      {state?.historyAvailable ? (
        <>
          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-faint"><ACTIVITY_KIND_ICONS.transfer size={14} aria-hidden="true" />Transfer events · blocks {state.fromBlock.toLocaleString("en-US")}–{state.toBlock.toLocaleString("en-US")}</p>
          {state.events.length ? (
            <ol className="mt-3 divide-y divide-line border-y border-line">
              {state.events.map((event) => {
                const KindIcon = event.kind === "Minted" ? ACTIVITY_KIND_ICONS.mint : event.kind === "Burned" ? ACTIVITY_KIND_ICONS.burn : ACTIVITY_KIND_ICONS.transfer;
                return (
                <li key={event.id} className="flex flex-wrap items-start justify-between gap-3 py-3 text-xs">
                  <div>
                    <p className="flex items-center gap-1.5 text-paper"><KindIcon size={14} aria-hidden="true" className="text-mute" />{event.kind}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-1.5 break-all font-mono text-[10px] text-faint"><span>{event.from}</span><ArrowRight size={14} aria-hidden="true" className="shrink-0" /><span>{event.to}</span></p>
                    <p className="mt-1 text-[10px] text-faint">{event.timestamp ? new Date(event.timestamp * 1000).toLocaleString("en-US") : "Timestamp unavailable"} · block {event.blockNumber.toLocaleString("en-US")}</p>
                  </div>
                  <a href={"https://basescan.org/tx/" + event.transactionHash} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 text-[11px] underline underline-offset-4">Transaction <ExternalLink size={14} aria-hidden="true" /></a>
                </li>
                );
              })}
            </ol>
          ) : <p className="mt-3 flex items-center gap-2 text-xs text-faint"><History size={14} aria-hidden="true" />No transfer events in this block window.</p>}
          {state.fromBlock > state.deploymentBlock ? <button type="button" disabled={olderLoading} onClick={() => void loadOlder()} className="mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line px-4 py-2 text-xs disabled:opacity-50">{olderLoading ? <><Loader2 size={14} aria-hidden="true" className="animate-spin" />Loading…</> : <><History size={14} aria-hidden="true" />Load older ownership events</>}</button> : null}
        </>
      ) : !loading && !error ? (
        <p className="mt-3 text-xs leading-5 text-mute">Current ownership was read from the collection contract. PLUCO currently indexes full transfer history only for its reference collection; this collection&apos;s historical transfers are not yet indexed here.</p>
      ) : null}
    </section>
  );
}
