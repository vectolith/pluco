"use client";

import { useState } from "react";
import { BrowserProvider, Contract, parseEther } from "ethers";
import { Loader2, Pencil, X } from "lucide-react";
import { useWallet } from "@/components/wallet-provider";
import { BASE_MAINNET, loadChainConfig } from "@/lib/chain-config";

const ABI = [
  "function updatePrice(uint256 listingId,uint256 price)",
  "function cancel(uint256 listingId)",
];

export function ListingManager({ listingId, seller, priceWei, marketplaceAddress }: {
  listingId: number;
  marketplaceAddress: string;
  seller: string;
  priceWei: string;
}) {
  const { account, provider, switchChain } = useWallet();
  const [price, setPrice] = useState(() => {
    const whole = BigInt(priceWei);
    const fraction = (whole % 10n ** 18n).toString().padStart(18, "0").replace(/0+$/, "");
    return whole / 10n ** 18n + (fraction ? "." + fraction : "");
  });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [txHash, setTxHash] = useState("");

  if (!account || account.toLowerCase() !== seller.toLowerCase()) return null;

  async function submit(action: "price" | "cancel") {
    if (!provider || !account) {
      setNotice("Reconnect the wallet that created this listing.");
      return;
    }
    setBusy(true);
    setNotice("");
    setTxHash("");
    try {
      const nextPrice = action === "price" ? parseEther(price.trim()) : 0n;
      if (action === "price" && nextPrice <= 0n) throw new Error("Enter a price greater than zero.");
      const config = await loadChainConfig();
      if (!marketplaceAddress || config.chainId !== BASE_MAINNET) throw new Error("The Base marketplace is not configured.");
      await switchChain(BASE_MAINNET);
      const wallet = new BrowserProvider(provider as never);
      const signer = await wallet.getSigner();
      const market = new Contract(marketplaceAddress, ABI, signer);
      if (action === "price") {
        await market.updatePrice.staticCall(listingId, nextPrice);
        const tx = await market.updatePrice(listingId, nextPrice);
        setTxHash(tx.hash);
        setNotice("Price update submitted. Waiting for Base confirmation…");
        const receipt = await tx.wait();
        if (!receipt || receipt.status !== 1) throw new Error("Price update did not confirm.");
      } else {
        await market.cancel.staticCall(listingId);
        const tx = await market.cancel(listingId);
        setTxHash(tx.hash);
        setNotice("Delisting submitted. Waiting for Base confirmation…");
        const receipt = await tx.wait();
        if (!receipt || receipt.status !== 1) throw new Error("Delisting did not confirm.");
      }
      setNotice(action === "price" ? "Listing price updated on Base." : "Listing cancelled on Base.");
      window.setTimeout(() => window.location.reload(), 1200);
    } catch (error) {
      const code = (error as { code?: number }).code;
      setNotice(code === 4001 ? "Transaction cancelled in wallet." : error instanceof Error ? error.message : "Listing update failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-4 rounded-2xl border border-line bg-surface p-4" aria-label="Manage your listing">
      <p className="text-[11px] uppercase tracking-[.14em] text-faint">Your listing</p>
      <label className="mt-3 block text-[11px] text-mute" htmlFor="pluco-listing-price">Price in ETH</label>
      <div className="mt-1 flex gap-2">
        <input id="pluco-listing-price" inputMode="decimal" value={price} onChange={(event) => setPrice(event.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-line bg-ink px-3 py-2 text-[13px] text-paper outline-none focus:border-paper/40" />
        <button type="button" onClick={() => void submit("price")} disabled={busy} className="btn-secondary">
          {busy ? <Loader2 size={13} className="animate-spin" /> : <Pencil size={13} />} Update
        </button>
      </div>
      <button type="button" onClick={() => void submit("cancel")} disabled={busy}
        className="mt-3 inline-flex items-center gap-1.5 text-[11.5px] text-mute transition hover:text-paper disabled:opacity-50">
        <X size={13} /> Cancel listing
      </button>
      {notice ? <p role="status" className="mt-3 break-all text-[11px] leading-5 text-mute">{notice}{txHash ? <a className="ml-1 underline text-paper" href={"https://basescan.org/tx/" + txHash} target="_blank" rel="noreferrer">View transaction</a> : null}</p> : null}
    </section>
  );
}
