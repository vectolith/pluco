"use client";

import { useEffect, useState } from "react";
import { Contract, getAddress, Interface, JsonRpcProvider, toBeHex, zeroPadValue, ZeroAddress } from "ethers";
import { ExternalLink, Loader2 } from "lucide-react";
import { loadChainConfig, BASE_MAINNET } from "@/lib/chain-config";
import { BASE_RPC_URL } from "@/lib/rpc";

const ABI = [
  "event Transfer(address indexed from,address indexed to,uint256 indexed tokenId)",
  "function ownerOf(uint256 tokenId) view returns (address)",
];
const transferInterface = new Interface(ABI);
const TRANSFER_TOPIC = transferInterface.getEvent("Transfer")!.topicHash;
const WINDOW_SIZE = 2000;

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
  const provider = new JsonRpcProvider(BASE_RPC_URL, BASE_MAINNET);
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

  const receipt = await provider.getTransactionReceipt(config.originalsDeploymentTx);
  if (!receipt || receipt.status !== 1 || receipt.contractAddress?.toLowerCase() !== collection.toLowerCase()) {
    throw new Error("The PLUCO Originals deployment transaction does not match this collection address.");
  }

  const latest = await provider.getBlockNumber();
  const end = Math.min(toBlock ?? latest, latest);
  const from = Math.max(receipt.blockNumber, end - WINDOW_SIZE + 1);
  if (from > end) {
    return { owner, events: [], historyAvailable: true, fromBlock: from, toBlock: end, deploymentBlock: receipt.blockNumber };
  }

  const tokenTopic = zeroPadValue(toBeHex(BigInt(tokenId)), 32);
  const logs = await provider.getLogs({
    address: collection,
    fromBlock: from,
    toBlock: end,
    topics: [TRANSFER_TOPIC, null, null, tokenTopic],
  });
  const events = await Promise.all(logs.map(async (log): Promise<TransferEvent> => {
    const parsed = transferInterface.parseLog({ topics: [...log.topics], data: log.data });
    if (!parsed) throw new Error("Could not decode an ERC-721 Transfer event.");
    const sender = getAddress("0x" + String(log.topics[1]).slice(-40));
    const recipient = getAddress("0x" + String(log.topics[2]).slice(-40));
    const timestamp = (await provider.getBlock(log.blockNumber))?.timestamp ?? 0;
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

export function OwnershipHistory({ collection, tokenId }: { collection: string; tokenId: string | number }) {
  const [state, setState] = useState<OwnershipResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [olderLoading, setOlderLoading] = useState(false);
  const [error, setError] = useState("");
  const token = String(tokenId);

  useEffect(() => {
    let live = true;
    void readOwnership(collection, token).then((result) => {
      if (!live) return;
      setState(result);
      setError("");
    }).catch((cause: unknown) => {
      if (live) setError(cause instanceof Error ? cause.message : "Could not read token ownership from Base.");
    }).finally(() => {
      if (live) setLoading(false);
    });
    return () => { live = false; };
  }, [collection, token]);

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
      setError(cause instanceof Error ? cause.message : "Could not load older ownership events.");
    } finally {
      setOlderLoading(false);
    }
  }

  return (
    <section className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <h2 className="text-[15px] font-medium">Ownership</h2>
        {state?.owner ? <a href={"https://basescan.org/address/" + state.owner} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-mono text-[11px] text-body underline underline-offset-4">{state.owner} <ExternalLink size={11} /></a> : null}
      </div>
      {loading ? <p className="mt-4 flex items-center gap-2 text-xs text-faint"><Loader2 size={13} className="animate-spin" /> Reading ownerOf and transfer logs…</p> : null}
      {error ? <p role="alert" className="mt-4 text-xs text-mute">{error}</p> : null}
      {!loading && !error && !state?.owner ? <p className="mt-4 text-xs text-mute">Current owner is unavailable. The token may not exist, may have been burned, or the collection may not expose ERC-721 ownerOf.</p> : null}
      {state?.historyAvailable ? (
        <>
          <p className="mt-3 text-[11px] text-faint">Transfer events · blocks {state.fromBlock.toLocaleString()}–{state.toBlock.toLocaleString()}</p>
          {state.events.length ? (
            <ol className="mt-3 divide-y divide-line border-y border-line">
              {state.events.map((event) => (
                <li key={event.id} className="flex flex-wrap items-start justify-between gap-3 py-3 text-xs">
                  <div>
                    <p className="text-paper">{event.kind}</p>
                    <p className="mt-1 break-all font-mono text-[10px] text-faint">{event.from} → {event.to}</p>
                    <p className="mt-1 text-[10px] text-faint">{event.timestamp ? new Date(event.timestamp * 1000).toLocaleString() : "Timestamp unavailable"} · block {event.blockNumber.toLocaleString()}</p>
                  </div>
                  <a href={"https://basescan.org/tx/" + event.transactionHash} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] underline underline-offset-4">Transaction <ExternalLink size={10} /></a>
                </li>
              ))}
            </ol>
          ) : <p className="mt-3 text-xs text-faint">No transfer events in this block window.</p>}
          {state.fromBlock > state.deploymentBlock ? <button type="button" disabled={olderLoading} onClick={() => void loadOlder()} className="mt-4 border border-line px-3 py-2 text-xs disabled:opacity-50">{olderLoading ? "Loading…" : "Load older ownership events"}</button> : null}
        </>
      ) : !loading && !error ? (
        <p className="mt-3 text-xs leading-5 text-mute">Current ownership was read from the collection contract. PLUCO currently indexes full transfer history only for its reference collection; this collection&apos;s historical transfers are not yet indexed here.</p>
      ) : null}
    </section>
  );
}
