"use client";

/**
 * Launch a collection: pick the chain, name the collection, set its royalty, give the first
 * artwork, then create it with that chain's factory and register it.
 */

import { useMemo, useState } from "react";
import { Contract, JsonRpcProvider } from "ethers";
import { Loader2 } from "lucide-react";
import { liveChains, type PlucoChain } from "@/lib/chains";
import { loadWallet, walletFrom } from "@/lib/wallet/embedded-wallet";

const FACTORY_ABI = [
  "function create(string name, string symbol, uint96 royaltyBps, string firstTokenURI) returns (address)",
];

const REGISTRY_ABI = [
  "function register(address collection, string name, string category, string metadataURI) returns (bool)",
];

export function LaunchForm() {
  const chains = useMemo(() => liveChains(), []);
  const [chain, setChain] = useState<PlucoChain>(chains[0]);
  const [name, setName] = useState("");
  const [symbol, setSymbol] = useState("");
  const [royaltyBps, setRoyaltyBps] = useState("750");
  const [firstTokenURI, setFirstTokenURI] = useState("");
  const [category, setCategory] = useState("art");
  const [passphrase, setPassphrase] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [collection, setCollection] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function create() {
    setError(null);
    setStatus(null);
    if (!name.trim() || !symbol.trim() || !firstTokenURI.trim()) {
      setError("Name, symbol and the first artwork URI are required.");
      return;
    }
    const bps = Number(royaltyBps);
    if (!Number.isInteger(bps) || bps < 0 || bps > 2000) {
      setError("Royalty must be between 0 and 20% (0 to 2000 bps).");
      return;
    }
    if (!chain.contracts.collectionFactory) {
      setError(`The collection factory is not configured on ${chain.name} yet.`);
      return;
    }
    const stored = loadWallet();
    if (!stored) {
      setError("Create or restore a wallet first.");
      return;
    }
    setBusy(true);
    try {
      const provider = new JsonRpcProvider(chain.rpcUrl, chain.id);
      const signer = (await walletFrom(stored, passphrase)).connect(provider);
      const factory = new Contract(chain.contracts.collectionFactory, FACTORY_ABI, signer);
      const tx = await factory.create(name.trim(), symbol.trim(), bps, firstTokenURI.trim());
      setStatus("Creating the collection on " + chain.name + "…");
      const receipt = await tx.wait();
      const created = (receipt.logs ?? [])
        .map((log: { data: string }) => log.data)
        .find((data: string) => data.length >= 66);
      setCollection(created ? "0x" + created.slice(26, 66) : null);
      setStatus("Collection created. Transaction " + tx.hash);
    } catch {
      setError("The collection was not created.");
    } finally {
      setBusy(false);
    }
  }

  async function register() {
    if (!collection || !chain.contracts.registry) return;
    setBusy(true);
    setError(null);
    try {
      const stored = loadWallet();
      if (!stored) throw new Error("no wallet");
      const provider = new JsonRpcProvider(chain.rpcUrl, chain.id);
      const signer = (await walletFrom(stored, passphrase)).connect(provider);
      const registry = new Contract(chain.contracts.registry, REGISTRY_ABI, signer);
      const tx = await registry.register(collection, name.trim(), category.trim() || "art", "");
      setStatus("Registering the collection…");
      await tx.wait();
      setStatus("Collection registered. Transaction " + tx.hash);
    } catch {
      setError("The collection could not be registered.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid max-w-[560px] gap-4 rounded-2xl border border-line bg-surface p-6">
      <div>
        <p className="eyebrow">Chain</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {chains.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setChain(option)}
              className={
                option.id === chain.id
                  ? "rounded-full border border-paper px-3 py-1.5 text-[12px] text-paper"
                  : "rounded-full border border-line px-3 py-1.5 text-[12px] text-mute"
              }
            >
              {option.name}
            </button>
          ))}
        </div>
      </div>

      <label className="grid gap-1 text-[12px] text-mute">
        Collection name
        <input value={name} onChange={(event) => setName(event.target.value)} className="rounded-lg border border-line bg-ink px-3 py-2 text-[13px] text-paper" />
      </label>
      <label className="grid gap-1 text-[12px] text-mute">
        Symbol
        <input value={symbol} onChange={(event) => setSymbol(event.target.value)} className="rounded-lg border border-line bg-ink px-3 py-2 text-[13px] text-paper" />
      </label>
      <label className="grid gap-1 text-[12px] text-mute">
        Royalty (basis points, max 2000)
        <input value={royaltyBps} onChange={(event) => setRoyaltyBps(event.target.value)} className="rounded-lg border border-line bg-ink px-3 py-2 text-[13px] text-paper" />
      </label>
      <label className="grid gap-1 text-[12px] text-mute">
        First artwork URI
        <input value={firstTokenURI} onChange={(event) => setFirstTokenURI(event.target.value)} placeholder="ipfs://…" className="rounded-lg border border-line bg-ink px-3 py-2 text-[13px] text-paper" />
      </label>
      <label className="grid gap-1 text-[12px] text-mute">
        Category (for the registry)
        <input value={category} onChange={(event) => setCategory(event.target.value)} className="rounded-lg border border-line bg-ink px-3 py-2 text-[13px] text-paper" />
      </label>
      <label className="grid gap-1 text-[12px] text-mute">
        Wallet passphrase
        <input type="password" value={passphrase} onChange={(event) => setPassphrase(event.target.value)} className="rounded-lg border border-line bg-ink px-3 py-2 text-[13px] text-paper" />
      </label>

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={create} disabled={busy} className="btn inline-flex items-center gap-2 text-[12px]">
          {busy ? <Loader2 size={13} className="animate-spin" /> : null} Create collection
        </button>
        {collection ? (
          <button type="button" onClick={register} disabled={busy} className="btn btn-secondary text-[12px]">Register it</button>
        ) : null}
      </div>

      {collection ? <p className="break-all font-mono text-[12px] text-paper">{collection}</p> : null}
      {status ? <p className="text-[12.5px] text-body">{status}</p> : null}
      {error ? <p className="text-[12.5px] text-gold">{error}</p> : null}
    </div>
  );
}
