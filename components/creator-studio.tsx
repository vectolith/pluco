"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BrowserProvider, Contract, formatEther } from "ethers";
import { useWallet } from "@/components/wallet-provider";
import { BASE_MAINNET, loadChainConfig } from "@/lib/chain-config";
import { shortAddress } from "@/lib/onchain";

type StudioCollection = {
  address: string;
  name: string;
  symbol: string;
  owner: string;
  minted: number | null;
  supply: number | null;
  price: string | null;
  saleOpen: boolean | null;
};

const REGISTRY_READ = [
  "function collectionsByArtist(address artist) view returns(address[])",
];
const COLLECTION_READ = [
  "function owner() view returns(address)",
  "function name() view returns(string)",
  "function symbol() view returns(string)",
  "function totalMinted() view returns(uint256)",
  "function maxSupply() view returns(uint256)",
  "function mintPrice() view returns(uint256)",
  "function saleOpen() view returns(bool)",
];
const COLLECTION_WRITE = ["function setSaleOpen(bool open)"];
const MARKET_READ = ["function credits(address account) view returns(uint256)", "function withdraw()"];

export function CreatorStudio() {
  const { account, provider, switchChain, onBase } = useWallet();
  const [collections, setCollections] = useState<StudioCollection[]>([]);
  const [credit, setCredit] = useState("0");
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");
  const [txHash, setTxHash] = useState("");

  const refresh = useCallback(async () => {
    if (!account) {
      setCollections([]);
      setCredit("0");
      return;
    }
    setLoading(true);
    setNotice("");
    try {
      const config = await loadChainConfig();
      if (config.chainId !== BASE_MAINNET || !config.registry || !config.marketplace) {
        throw new Error("PLUCO's Base registry or marketplace is not configured.");
      }
      const rpc = new Contract(config.registry, REGISTRY_READ, new (await import("ethers")).JsonRpcProvider("https://mainnet.base.org", BASE_MAINNET));
      const addresses = await rpc.collectionsByArtist(account) as string[];
      const read = new (await import("ethers")).JsonRpcProvider("https://mainnet.base.org", BASE_MAINNET);
      const rows = await Promise.all(addresses.map(async (address) => {
        const collection = new Contract(address, COLLECTION_READ, read);
        const [owner, name, symbol, minted, supply, price, sale] = await Promise.all([
          collection.owner().catch(() => ""),
          collection.name().catch(() => "Unknown collection"),
          collection.symbol().catch(() => ""),
          collection.totalMinted().catch(() => null),
          collection.maxSupply().catch(() => null),
          collection.mintPrice().catch(() => null),
          collection.saleOpen().catch(() => null),
        ]);
        return {
          address,
          name: String(name),
          symbol: String(symbol),
          owner: String(owner),
          minted: minted === null ? null : Number(minted),
          supply: supply === null ? null : Number(supply),
          price: price === null ? null : formatEther(price as bigint),
          saleOpen: sale === null ? null : Boolean(sale),
        };
      }));
      const market = new Contract(config.marketplace, MARKET_READ, read);
      const balance = await market.credits(account).catch(() => BigInt(0));
      setCollections(rows);
      setCredit(formatEther(balance as bigint));
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not load your creator studio.");
    } finally {
      setLoading(false);
    }
  }, [account]);

  useEffect(() => { void refresh(); }, [refresh]);

  async function toggleSale(row: StudioCollection) {
    if (!provider || !account) {
      setNotice("Connect the wallet that owns this collection.");
      return;
    }
    if (row.owner.toLowerCase() !== account.toLowerCase()) {
      setNotice("Only the collection's current owner can change its sale status.");
      return;
    }
    setBusy(row.address);
    setNotice("");
    setTxHash("");
    try {
      await switchChain(BASE_MAINNET);
      const config = await loadChainConfig();
      const wallet = new BrowserProvider(provider as never);
      const signer = await wallet.getSigner();
      const collection = new Contract(row.address, [...COLLECTION_READ, ...COLLECTION_WRITE], signer);
      await collection.setSaleOpen.staticCall(!row.saleOpen);
      const tx = await collection.setSaleOpen(!row.saleOpen);
      setTxHash(tx.hash);
      setNotice("Sale-status transaction submitted. Waiting for Base confirmation…");
      const receipt = await tx.wait();
      if (!receipt || receipt.status !== 1) throw new Error("Sale-status transaction did not confirm.");
      setNotice(!row.saleOpen ? "Primary sale opened." : "Primary sale paused.");
      await refresh();
    } catch (error) {
      const code = (error as { code?: number }).code;
      setNotice(code === 4001 ? "Transaction cancelled in wallet." : error instanceof Error ? error.message : "Could not update sale status.");
    } finally {
      setBusy("");
    }
  }

  async function withdraw() {
    if (!provider || !account) return;
    setBusy("withdraw");
    setNotice("");
    setTxHash("");
    try {
      await switchChain(BASE_MAINNET);
      const config = await loadChainConfig();
      if (!config.marketplace) throw new Error("Marketplace is not configured.");
      const wallet = new BrowserProvider(provider as never);
      const signer = await wallet.getSigner();
      const market = new Contract(config.marketplace, MARKET_READ, signer);
      const amount = await market.credits(account) as bigint;
      if (amount <= BigInt(0)) throw new Error("There are no marketplace proceeds to withdraw.");
      await market.withdraw.staticCall();
      const tx = await market.withdraw();
      setTxHash(tx.hash);
      setNotice("Withdrawal submitted. Waiting for Base confirmation…");
      const receipt = await tx.wait();
      if (!receipt || receipt.status !== 1) throw new Error("Withdrawal did not confirm.");
      setNotice("Marketplace proceeds withdrawn to your connected wallet.");
      await refresh();
    } catch (error) {
      const code = (error as { code?: number }).code;
      setNotice(code === 4001 ? "Transaction cancelled in wallet." : error instanceof Error ? error.message : "Withdrawal failed.");
    } finally {
      setBusy("");
    }
  }

  if (!account) {
    return <div className="border border-line bg-surface p-8 sm:p-10"><p className="eyebrow">Creator studio</p><h1 className="mt-3 text-3xl">Your work, in one place.</h1><p className="mt-3 max-w-xl text-sm leading-6 text-mute">Connect the wallet you use to register collections to manage primary sales and withdraw marketplace proceeds.</p><Link href="/launch" className="btn mt-6 inline-flex">Create a collection</Link></div>;
  }

  return <div className="space-y-8">
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
      <div><p className="eyebrow">Creator studio</p><h1 className="mt-3 text-3xl sm:text-4xl">Your studio</h1><p className="mt-2 font-mono text-xs text-mute">{shortAddress(account)} · {onBase ? "Base mainnet" : "Switch to Base to transact"}</p></div>
      <div className="flex gap-2"><Link href="/launch" className="btn">New collection</Link><button type="button" onClick={() => void refresh()} className="btn-secondary">Refresh</button></div>
    </header>
    <section className="grid gap-3 sm:grid-cols-3">
      <div className="border border-line bg-surface p-5"><p className="text-xs text-faint">Registered collections</p><p className="num mt-2 text-3xl">{collections.length}</p></div>
      <div className="border border-line bg-surface p-5"><p className="text-xs text-faint">Marketplace proceeds</p><p className="num mt-2 text-3xl">{Number(credit).toLocaleString(undefined,{maximumFractionDigits:6})} ETH</p></div>
      <div className="border border-line bg-surface p-5"><p className="text-xs text-faint">Network</p><p className="mt-2 text-2xl">Base</p></div>
    </section>
    <section className="border border-line bg-surface p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="eyebrow">Earnings</p><h2 className="mt-2 text-xl">Marketplace proceeds</h2><p className="mt-1 text-xs leading-5 text-mute">Your sale proceeds are credited by the marketplace contract and can be withdrawn to this wallet.</p></div><button type="button" disabled={busy !== "" || Number(credit) <= 0} onClick={() => void withdraw()} className="btn disabled:opacity-40">{busy === "withdraw" ? "Withdrawing…" : "Withdraw proceeds"}</button></div>
    </section>
    <section>
      <div className="mb-4 flex items-end justify-between"><div><p className="eyebrow">Your collections</p><h2 className="mt-2 text-xl">Collection management</h2></div><span className="text-xs text-faint">{collections.length} registered</span></div>
      {loading ? <p className="border border-line bg-surface p-6 text-sm text-mute">Reading your collections from Base…</p> : collections.length === 0 ? <div className="border border-line bg-surface p-7"><h3 className="text-lg">No registered collections found.</h3><p className="mt-2 text-sm text-mute">Collections registered by this wallet will appear here. A wallet that only owns pieces from other creators will not show those pieces in this creator list.</p><Link href="/launch" className="btn mt-5 inline-flex">Launch your first collection</Link></div> : <div className="space-y-3">{collections.map((row) => <article key={row.address} className="border border-line bg-surface p-5 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-4"><div><h3 className="text-lg">{row.name}</h3><p className="mt-1 font-mono text-xs text-faint">{shortAddress(row.address)}{row.symbol ? " · "+row.symbol : ""}</p><p className="mt-3 text-xs text-mute">{row.minted === null ? "Supply unavailable" : row.minted+" minted"}{row.supply === null ? "" : " of "+row.supply}{row.price === null ? "" : " · "+row.price+" ETH primary price"}</p></div><div className="flex flex-wrap items-center gap-2"><span className={"border px-2.5 py-1 text-xs "+(row.saleOpen ? "border-emerald-500/30 text-emerald-300" : "border-line text-mute")}>{row.saleOpen === null ? "Sale state unavailable" : row.saleOpen ? "Sale open" : "Sale paused"}</span><Link href={"/mint?collection="+row.address} className="btn-secondary">Create piece</Link><a href={"https://basescan.org/address/"+row.address} target="_blank" rel="noreferrer" className="btn-secondary">Contract</a></div></div>{row.owner.toLowerCase() === account.toLowerCase() && row.saleOpen !== null ? <div className="mt-4 border-t border-line pt-4"><button type="button" disabled={busy !== ""} onClick={() => void toggleSale(row)} className="btn-secondary">{busy === row.address ? "Confirming…" : row.saleOpen ? "Pause primary sale" : "Open primary sale"}</button></div> : <p className="mt-4 border-t border-line pt-4 text-xs text-mute">This wallet is not the current collection owner; sale controls are read-only.</p>}</article>)}</div>}
    </section>
    {notice ? <p role="status" className="break-all border border-line bg-surface p-4 text-sm">{notice}{txHash ? <a className="link-underline ml-2" href={"https://basescan.org/tx/"+txHash} target="_blank" rel="noreferrer">View transaction</a> : null}</p> : null}
    <p className="text-xs leading-5 text-faint">This studio currently reports collections registered by this wallet and marketplace proceeds. Token ownership is not enumerable from the deployed V1 contracts; your complete wallet holdings are not represented here.</p>
  </div>;
}
