"use client";

import { useCallback, useEffect, useState } from "react";
import { BrowserProvider, Contract, JsonRpcProvider, formatEther, parseEther } from "ethers";
import { Loader2 } from "lucide-react";
import { useWallet } from "@/components/wallet-provider";
import { BASE_MAINNET, loadChainConfig } from "@/lib/chain-config";
import { BASE_RPC_URL } from "@/lib/rpc";

const ABI = [
  "function getOfferCount(address collection,uint256 tokenId) view returns(uint256)",
  "function getOffers(address collection,uint256 tokenId,uint256 offset,uint256 limit) view returns(uint256[])",
  "function offers(uint256 offerId) view returns(address bidder,address collection,uint256 tokenId,uint256 amount,uint64 expiresAt,bool active)",
  "function credits(address account) view returns(uint256)",
  "function withdraw()",
  "function makeOffer(address collection,uint256 tokenId,uint64 expiresAt) payable returns(uint256)",
  "function cancelOffer(uint256 offerId)",
  "function expireOffer(uint256 offerId)",
  "function acceptOffer(uint256 offerId)",
];
const NFT_ABI = [
  "function ownerOf(uint256 tokenId) view returns(address)",
  "function getApproved(uint256 tokenId) view returns(address)",
  "function isApprovedForAll(address owner,address operator) view returns(bool)",
  "function approve(address to,uint256 tokenId)",
];

type OfferRow = {
  id: bigint;
  bidder: string;
  amount: bigint;
  expiresAt: bigint;
  active: boolean;
};

export function OfferPanel({ collection, tokenId }: { collection: string; tokenId: number }) {
  const { account, provider, switchChain } = useWallet();
  const [enabled, setEnabled] = useState(false);
  const [amount, setAmount] = useState("");
  const [rows, setRows] = useState<OfferRow[]>([]);
  const [creditBalances, setCreditBalances] = useState<{ address: string; balance: bigint; legacy: boolean }[]>([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [txHash, setTxHash] = useState("");

  const refresh = useCallback(async () => {
    const config = await loadChainConfig();
    setEnabled(config.marketplaceOffersEnabled === true);
    const read = new Contract(config.marketplace, ABI, new JsonRpcProvider(BASE_RPC_URL, BASE_MAINNET));
    const creditAddresses = [...new Set([config.marketplace, config.legacyMarketplace].filter(Boolean))] as string[];
    const balances = await Promise.all(creditAddresses.map(async (address) => ({
      address,
      balance: account ? BigInt(await new Contract(address, ABI, new JsonRpcProvider(BASE_RPC_URL, BASE_MAINNET)).credits(account)) : 0n,
      legacy: Boolean(config.legacyMarketplace && address.toLowerCase() === config.legacyMarketplace.toLowerCase()),
    })));
    setCreditBalances(balances);
    if (config.marketplaceOffersEnabled !== true) {
      setRows([]);
      return;
    }
    const total = BigInt(await read.getOfferCount(collection, BigInt(tokenId)));
    const offset = total > 50n ? total - 50n : 0n;
    const ids: bigint[] = await read.getOffers(collection, BigInt(tokenId), offset, 50);
    const values = await Promise.all(ids.map(async (id) => {
      const row = await read.offers(id);
      return {
        id,
        bidder: String(row[0]),
        amount: BigInt(row[3]),
        expiresAt: BigInt(row[4]),
        active: Boolean(row[5]),
      };
    }));
    setRows(values.filter((row) => row.active)
      .sort((a, b) => a.amount > b.amount ? -1 : a.amount < b.amount ? 1 : 0));
  }, [collection, tokenId, account]);

  useEffect(() => { void refresh().catch((error) => setStatus(error instanceof Error ? error.message : "Offers could not be loaded.")); }, [refresh]);

  async function act(action: "make" | "cancel" | "expire" | "accept" | "withdraw", offerId?: bigint, settlementAddress?: string) {
    if (!provider || !account) { setStatus("Connect a wallet to continue."); return; }
    setBusy(true); setStatus(""); setTxHash("");
    try {
      const config = await loadChainConfig();
      if ((action !== "withdraw" && !config.marketplaceOffersEnabled) || config.chainId !== BASE_MAINNET) {
        throw new Error("The unified onchain offer system is not enabled for this deployment.");
      }
      await switchChain(BASE_MAINNET);
      const wallet = new BrowserProvider(provider as never);
      const signer = await wallet.getSigner();
      const market = new Contract(action === "withdraw" && settlementAddress ? settlementAddress : config.marketplace, ABI, signer);
      let tx;
      if (action === "make") {
        const value = parseEther(amount.trim());
        if (value <= 0n) throw new Error("Enter an offer greater than zero.");
        const expiry = BigInt(Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60);
        await market.makeOffer.staticCall(collection, BigInt(tokenId), expiry, { value });
        tx = await market.makeOffer(collection, BigInt(tokenId), expiry, { value });
      } else if (action === "cancel") {
        await market.cancelOffer.staticCall(offerId);
        tx = await market.cancelOffer(offerId);
      } else if (action === "expire") {
        await market.expireOffer.staticCall(offerId);
        tx = await market.expireOffer(offerId);
      } else if (action === "withdraw") {
        await market.withdraw.staticCall();
        tx = await market.withdraw();
      } else {
        const nft = new Contract(collection, NFT_ABI, signer);
        const owner = String(await nft.ownerOf(BigInt(tokenId)));
        if (owner.toLowerCase() !== account.toLowerCase()) throw new Error("Only the current NFT owner can accept this offer.");
        const approved = String(await nft.getApproved(BigInt(tokenId)));
        const approvedAll = Boolean(await nft.isApprovedForAll(account, config.marketplace));
        if (approved.toLowerCase() !== config.marketplace.toLowerCase() && !approvedAll) {
          await nft.approve.staticCall(config.marketplace, BigInt(tokenId));
          const approval = await nft.approve(config.marketplace, BigInt(tokenId));
          setTxHash(approval.hash);
          setStatus("NFT approval submitted. Waiting for confirmation…");
          const approvalReceipt = await approval.wait();
          if (!approvalReceipt || approvalReceipt.status !== 1) throw new Error("NFT approval did not confirm.");
        }
        await market.acceptOffer.staticCall(offerId);
        tx = await market.acceptOffer(offerId);
      }
      setTxHash(tx.hash);
      setStatus("Transaction submitted. Waiting for Base confirmation…");
      const receipt = await tx.wait();
      if (!receipt || receipt.status !== 1) throw new Error("Transaction did not confirm successfully.");
      setStatus(action === "make" ? "Offer escrowed on Base." : action === "accept" ? "Offer accepted and NFT transferred." : action === "cancel" ? "Offer cancelled. Escrow is available to withdraw." : action === "expire" ? "Expired offer released. Escrow is available to withdraw." : "ETH credit withdrawn to your wallet.");
      await refresh();
    } catch (error) {
      const code = (error as { code?: number }).code;
      setStatus(code === 4001 ? "Transaction cancelled in wallet." : error instanceof Error ? error.message : "Offer action failed.");
    } finally { setBusy(false); }
  }

  if (!enabled) return (
    <section className="mt-4 rounded-2xl border border-line bg-surface p-4">
      <p className="text-[11px] text-faint">Offers</p>
      <p className="mt-2 text-[12px] leading-5 text-mute">Onchain offers will become available after the unified marketplace is deployed and independently verified. No browser-local offers are represented as bids.</p>
      {account ? creditBalances.filter((entry) => entry.balance > 0n).map((entry) => (
        <div key={entry.address} className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-line px-3 py-2">
          <div><p className="text-[10px] text-faint">{entry.legacy ? "Previous marketplace balance" : "Marketplace balance"}</p><p className="num text-[13px] text-paper">{formatEther(entry.balance)} ETH</p></div>
          <button type="button" onClick={() => void act("withdraw", undefined, entry.address)} disabled={busy} className="btn-secondary text-[11px]">Withdraw ETH</button>
        </div>
      )) : null}
      {status ? <p role="status" className="mt-3 break-all text-[11px] leading-5 text-mute">{status}{txHash ? <a href={"https://basescan.org/tx/" + txHash} target="_blank" rel="noreferrer" className="ml-1 underline">View transaction</a> : null}</p> : null}
    </section>
  );

  return (
    <section className="mt-4 rounded-2xl border border-line bg-surface p-4" aria-label="Onchain offers">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] uppercase tracking-[.14em] text-faint">Onchain offers</p>
        <button type="button" onClick={() => void refresh()} disabled={busy} className="text-[11px] text-mute underline">Refresh</button>
      </div>
      {account ? creditBalances.filter((entry) => entry.balance > 0n).map((entry) => (
        <div key={entry.address} className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-line px-3 py-2">
          <div><p className="text-[10px] text-faint">{entry.legacy ? "Previous marketplace balance" : "Marketplace balance"}</p><p className="num text-[13px] text-paper">{formatEther(entry.balance)} ETH</p></div>
          <button type="button" onClick={() => void act("withdraw", undefined, entry.address)} disabled={busy} className="btn-secondary text-[11px]">Withdraw ETH</button>
        </div>
      )) : null}
      {account ? (
        <div className="mt-3 flex gap-2">
          <input value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="decimal" placeholder="Offer in ETH" aria-label="Offer amount in ETH" className="min-w-0 flex-1 rounded-lg border border-line bg-ink px-3 py-2 text-[12px] text-paper" />
          <button type="button" onClick={() => void act("make")} disabled={busy} className="btn-secondary text-[11px]">Make offer</button>
        </div>
      ) : <p className="mt-2 text-[12px] text-mute">Connect a wallet to make or manage offers.</p>}
      <div className="mt-3 divide-y divide-line">
        {rows.map((row) => {
          const mine = account?.toLowerCase() === row.bidder.toLowerCase();
          return (
            <div key={row.id.toString()} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="num text-[13px] text-paper">{formatEther(row.amount)} ETH</p>
                <p className="truncate font-mono text-[10px] text-faint">{row.bidder.slice(0, 6)}…{row.bidder.slice(-4)} · expires {new Date(Number(row.expiresAt) * 1000).toLocaleDateString()}</p>
              </div>
              {row.expiresAt < BigInt(Math.floor(Date.now() / 1000))
                ? <button type="button" onClick={() => void act("expire", row.id)} disabled={busy} className="text-[11px] underline">Release expired escrow</button>
                : mine ? <button type="button" onClick={() => void act("cancel", row.id)} disabled={busy} className="text-[11px] underline">Cancel</button>
                : account ? <button type="button" onClick={() => void act("accept", row.id)} disabled={busy} className="text-[11px] underline">Accept</button> : null}
            </div>
          );
        })}
        {!rows.length ? <p className="py-3 text-[12px] text-mute">No active onchain offers for this item.</p> : null}
      </div>
      {status ? <p role="status" className="mt-3 break-all text-[11px] leading-5 text-mute">{busy ? <Loader2 size={12} className="mr-1 inline animate-spin" /> : null}{status}{txHash ? <a href={"https://basescan.org/tx/" + txHash} target="_blank" rel="noreferrer" className="ml-1 underline">View transaction</a> : null}</p> : null}
    </section>
  );
}
