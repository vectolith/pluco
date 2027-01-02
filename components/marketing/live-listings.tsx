"use client";

/** On-chain listing explorer with purchase and seller management controls. */
import { useEffect, useMemo, useRef, useState } from "react";
import { COLLECTION_CATEGORIES } from "@/lib/collection-categories";
import Link from "next/link";
import { Ban, ExternalLink, LayoutGrid, Loader2, Pencil, ScrollText, SearchX, ShoppingBag, Sparkles, Store, Tag, TriangleAlert } from "lucide-react";
import { categoryIcon, EmptyState } from "@/components/ui/market-icons";
import { ChainListing, readListings, shortAddress } from "@/lib/onchain";
import { useWallet } from "@/components/account/wallet-provider";
import { trackWalletActivity } from "@/lib/wallet/activity";
import { loadChainConfig, BASE_MAINNET } from "@/lib/chain-config";
import { getBaseProvider, waitForReceipt } from "@/lib/rpc";
import { safeMetadataHref } from "@/lib/market/uri";
import { assertBaseAndAccount, classifyTxError, isAllowedMarketplace } from "@/lib/tx-errors";
import { ensureTokenApproval, estimateGasWei, readNftApproval, requireGasBalance, staticCallOrThrow } from "@/lib/market/trade-preflight";
import {
  ERC20_ABI,
  decodeListingTuple,
  formatPaymentAmount,
  isEthPayment,
  marketplaceAbi,
  parsePaymentAmount,
  paymentTokenInfo,
} from "@/lib/contracts";
import { marketplaceVersionFor, saleBreakdown } from "@/lib/market/sale-math";
import { repriceBlockReason, unknownPaymentTokenReason } from "@/components/creator/batch-c-core";

const MARKET_INTERFACE_ABI = [
  "function buy(uint256 listingId)",
  "function cancel(uint256 listingId)",
  "function updatePrice(uint256 listingId,uint256 price)",
];

const filters = ["All", ...COLLECTION_CATEGORIES];
const NFT_PREFLIGHT_ABI = [
  "function ownerOf(uint256 tokenId) view returns (address)",
  "function getApproved(uint256 tokenId) view returns (address)",
  "function isApprovedForAll(address owner, address operator) view returns (bool)",
  "function approve(address to, uint256 tokenId)",
  "function royaltyInfo(uint256 tokenId, uint256 salePrice) view returns (address receiver, uint256 amount)",
  "function supportsInterface(bytes4 interfaceId) view returns (bool)",
];
const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";

export function LiveListings({ max = 24, filter = "All" }: { max?: number; filter?: string }) {
  const { account, provider, switchChain } = useWallet();
  const [state, setState] = useState<{ loading: boolean; configured: boolean; rows: ChainListing[]; error: string | null }>({ loading: true, configured: true, rows: [], error: null });
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [transactionHash, setTransactionHash] = useState("");
  const [priceInputs, setPriceInputs] = useState<Record<string, string>>({});
  const [unknownOutcome, setUnknownOutcome] = useState<string | null>(null);
  const sendInFlight = useRef(false);
  const [localFilter, setLocalFilter] = useState(filters.includes(filter) ? filter : "All");
  const [prevFilterProp, setPrevFilterProp] = useState(filter);
  if (prevFilterProp !== filter) {
    setPrevFilterProp(filter);
    setLocalFilter(filters.includes(filter) ? filter : "All");
  }

  async function refresh() {
    setState((current) => ({ ...current, loading: current.rows.length === 0, error: null }));
    const result = await readListings(max);
    setState({ loading: false, configured: result.configured, rows: result.data, error: result.error });
  }
  useEffect(() => { let live = true; readListings(max).then((r) => { if (live) setState({ loading: false, configured: r.configured, rows: r.data, error: r.error }); }); return () => { live = false; }; }, [max]);

  const visibleRows = useMemo(() => localFilter === "All" ? state.rows : state.rows.filter((r) => r.category.toLowerCase() === localFilter.toLowerCase()), [localFilter, state.rows]);

  async function send(method: "buy" | "cancel" | "updatePrice", row: ChainListing, price?: string) {
    if (sendInFlight.current) return;
    if (unknownOutcome !== null) { setNotice("A previous transaction was submitted, outcome unknown — check BaseScan and unlock below before sending another."); return; }
    if (!provider || !account) { setNotice("Connect your wallet to continue."); return; }
    let repriceWei: bigint | null = null;
    if (method === "updatePrice") {
      try {
        repriceWei = parsePaymentAmount((price ?? "").trim(), row.paymentToken);
      } catch {
        setNotice("Enter a valid " + (row.paymentSymbol ?? "token") + " price. Nothing was sent.");
        return;
      }
      if (repriceWei <= 0n) { setNotice("The new price must be greater than zero. Nothing was sent."); return; }
    }
    if (method === "buy") {
      const unknownToken = unknownPaymentTokenReason(row.paymentSymbol, row.paymentToken);
      if (unknownToken) { setNotice(unknownToken); return; }
    }
    if (method === "buy" && row.seller.toLowerCase() === account.toLowerCase()) {
      setNotice("You listed this item, so you cannot buy it from yourself.");
      return;
    }
    sendInFlight.current = true;
    let sentHash = "";
    setBusyId(row.marketplace.toLowerCase() + ":" + row.listingId); setNotice(""); setTransactionHash("");
    try {
      const { BrowserProvider, Contract, Interface, formatEther } = await import("ethers");
      const marketInterface = new Interface(MARKET_INTERFACE_ABI);
      const config = await loadChainConfig();
      if (!row.marketplace || config.chainId !== BASE_MAINNET) throw new Error("Marketplace configuration is not valid for Base.");
      // Settlement/management only on the configured marketplace (or its
      // legacy predecessor), never an arbitrary contract a row points at.
      if (!isAllowedMarketplace(row.marketplace, config)) {
        throw new Error("This listing's contract (" + row.marketplace + ") is not the configured PLUCO marketplace. Aborted — nothing was sent.");
      }
      try {
        await switchChain(BASE_MAINNET);
      } catch (switchError) {
        throw Object.assign(
          switchError instanceof Error ? switchError : new Error("Network switch to Base was not approved."),
          { code: "CHAIN_SWITCH_REJECTED" }
        );
      }
      const wallet = new BrowserProvider(provider as never);
      const signer = await wallet.getSigner();
      const assertNow = async () => {
        const [network, address] = await Promise.all([wallet.getNetwork(), signer.getAddress()]);
        assertBaseAndAccount(network.chainId, address, account);
      };
      await assertNow();
      // Re-read this listing on its own marketplace before sending.
      const marketRead = new Contract(row.marketplace, [...marketplaceAbi(row.marketplaceKind)], getBaseProvider());
      const fresh = decodeListingTuple(await marketRead.listings(row.listingId));
      if (!fresh || !fresh.active) throw new Error("This listing is no longer active on Base. Refresh to see current listings.");
      if (fresh.collection.toLowerCase() !== row.collection.toLowerCase() || fresh.tokenId !== BigInt(row.tokenId)) {
        throw new Error("This listing no longer matches the item shown. Aborted — nothing was sent.");
      }
      if (fresh.paymentToken.toLowerCase() !== row.paymentToken.toLowerCase()) {
        await refresh();
        throw new Error("The listing payment token changed since this page loaded. Aborted — review the refreshed listing.");
      }
      if (method === "buy" && fresh.price !== BigInt(row.priceAmount)) {
        await refresh();
        throw new Error("The listing price changed since this page loaded. Purchase aborted — review the refreshed price.");
      }
      if (method === "buy" && fresh.seller.toLowerCase() === account.toLowerCase()) {
        throw new Error("You listed this item, so you cannot buy it from yourself.");
      }
      if (method !== "buy" && fresh.seller.toLowerCase() !== account.toLowerCase()) {
        throw new Error("Only the listing seller can change or cancel this listing.");
      }
      // Unknown payment token (symbol null): never buy or reprice it --
      // its decimals are unverified, so no honest price can be shown.
      if (method === "buy" || method === "updatePrice") {
        const unknownToken = unknownPaymentTokenReason(
          paymentTokenInfo(fresh.paymentToken).symbol, fresh.paymentToken);
        if (unknownToken) throw new Error(unknownToken);
      }
      if (method === "updatePrice" && repriceWei !== null) {
        // Fresh fee/royalty at signing time; would-revert AND unknown
        // (read failed) both block the reprice.
        const nftRead = new Contract(fresh.collection, NFT_PREFLIGHT_ABI, getBaseProvider());
        const [feeNow, supportsRoyaltyNow] = await Promise.all([
          marketRead.feeBps().then((v: bigint) => BigInt(v)).catch(() => null),
          nftRead.supportsInterface("0x2a55205a").then(Boolean).catch(() => null),
        ]);
        let freshMath = null;
        if (feeNow !== null && supportsRoyaltyNow !== null) {
          let royaltyWei = 0n;
          let royaltyKnown = true;
          if (supportsRoyaltyNow) {
            const royalty = await nftRead.royaltyInfo(fresh.tokenId, repriceWei).catch(() => null);
            if (!royalty) royaltyKnown = false;
            else royaltyWei = String(royalty[0]).toLowerCase() === ZERO_ADDRESS ? 0n : BigInt(royalty[1]);
          }
          if (royaltyKnown) {
            freshMath = saleBreakdown(
              marketplaceVersionFor(row.marketplace, config), repriceWei, feeNow, royaltyWei);
          }
        }
        const repriceBlock = repriceBlockReason(freshMath);
        if (repriceBlock) throw new Error(repriceBlock);
      }
      if (method === "buy") {
        if (!config.registry) throw new Error("Registry configuration unavailable. Purchase aborted.");
        const registry = new Contract(config.registry, ["function isActive(address collection) view returns (bool)"], getBaseProvider());
        const active = await registry.isActive(row.collection);
        if (!active) throw new Error("Collection is delisted in the registry. Purchase aborted. V1 does not enforce this on-chain.");
      }
      const iface = marketInterface;
      if (method === "buy" && isEthPayment(row.paymentToken)) {
        const balanceWei = await getBaseProvider().getBalance(account);
        if (balanceWei < BigInt(row.priceAmount)) {
          throw new Error("Insufficient balance for the listing price plus Base gas. Fund your wallet first — nothing was sent.");
        }
      }
      if (method === "buy") {
        // Seller ownership + marketplace NFT approval preflight before
        // any ERC-20 allowance is requested from the buyer.
        const nftRead = new Contract(row.collection, NFT_PREFLIGHT_ABI, getBaseProvider());
        const currentOwner = String(await nftRead.ownerOf(BigInt(row.tokenId)));
        if (currentOwner.toLowerCase() !== fresh.seller.toLowerCase()) {
          throw new Error("The seller no longer owns this token, so this listing cannot settle. Purchase aborted — nothing was sent.");
        }
        const marketplaceApproved = await readNftApproval({
          nft: nftRead as never, tokenId: BigInt(row.tokenId),
          owner: fresh.seller, operator: row.marketplace,
        });
        if (!marketplaceApproved) {
          throw new Error("The seller has not approved the marketplace to transfer this token, so a purchase would revert onchain. Purchase aborted — nothing was sent and no token approval was requested.");
        }
      }
      if (method === "buy" && !isEthPayment(row.paymentToken)) {
        const token = new Contract(row.paymentToken, [...ERC20_ABI], signer);
        const approval = await ensureTokenApproval({
          token: token as never,
          account,
          spender: row.marketplace,
          amount: BigInt(row.priceAmount),
          amountText: formatPaymentAmount(BigInt(row.priceAmount), row.paymentToken),
          formatAmount: (value) => formatPaymentAmount(value, row.paymentToken),
          purpose: "purchase",
          assertNow,
          waitReceipt: (tx, label) => waitForReceipt(tx as never, label),
          onNotice: setNotice,
          onSubmitted: (hash) => { sentHash = hash; setTransactionHash(hash); trackWalletActivity(account, "approval", "Approve payment token on Base", hash); },
        });
        if (approval.approvedNow) {
          const after = decodeListingTuple(await marketRead.listings(row.listingId));
          if (!after || !after.active || after.price !== BigInt(row.priceAmount)) {
            throw new Error("The listing changed after approval. The token approval remains until spent or revoked — purchase aborted.");
          }
        }
      }
      const args = method === "updatePrice" ? [row.listingId, repriceWei as bigint] : [row.listingId];
      const data = iface.encodeFunctionData(method, args as never[]);
      const value = method === "buy" && isEthPayment(row.paymentToken) ? "0x" + BigInt(row.priceAmount).toString(16) : "0x0";
      const tx = { from: account, to: row.marketplace, data, value };
      const label = method === "buy" ? "Purchase" : method === "cancel" ? "Listing cancellation" : "Price update";
      await staticCallOrThrow(label, () =>
        getBaseProvider().call({ from: account, to: row.marketplace, data, value: BigInt(value) }));
      const [balanceWei, gasWei] = await Promise.all([
        getBaseProvider().getBalance(account),
        estimateGasWei(() => signer.estimateGas(tx), () => getBaseProvider().getFeeData()),
      ]);
      const valueWei = method === "buy" && isEthPayment(row.paymentToken) ? BigInt(row.priceAmount) : 0n;
      if (balanceWei < valueWei) {
        throw new Error("Insufficient balance for the listing price plus Base gas. Fund your wallet first — nothing was sent.");
      }
      requireGasBalance(balanceWei - valueWei, gasWei, (wei) => formatEther(wei), label.toLowerCase());
      await assertNow(); // chain + account immediately before signing
      const sent = await signer.sendTransaction(tx);
      sentHash = sent.hash;
      setTransactionHash(sent.hash);
      trackWalletActivity(account, method === "buy" ? "buy" : "market", (method === "buy" ? "Buy item" : "Marketplace action") + " on Base", sent.hash);
      setNotice("Transaction submitted.");
      const receipt = await waitForReceipt(sent);
      if (!receipt || receipt.status !== 1) throw new Error("Marketplace transaction was not confirmed successfully.");
      setNotice(method === "buy" ? "Purchase confirmed." : method === "cancel" ? "Listing cancellation confirmed. Note: cancelling does not revoke the marketplace approval for this token — it persists until the token moves or you revoke it from the item page." : "Price update confirmed.");
      await refresh();
    } catch (err) {
      const classified = classifyTxError(err, "Transaction failed. Check BaseScan before retrying.");
      if (classified.kind === "receipt-timeout") {
        setUnknownOutcome(classified.txHash ?? sentHash);
        if (classified.txHash) setTransactionHash(classified.txHash);
      }
      setNotice(classified.message);
    } finally { sendInFlight.current = false; setBusyId(null); }
  }

  if (state.loading) return <div role="status" className="mt-10 flex items-center gap-3 border border-line bg-surface px-5 py-4 text-[13px] text-faint"><Loader2 size={14} aria-hidden="true" className="animate-spin" /> Reading listings from Base…</div>;
  if (!state.configured) return <div className="mt-14 border border-line bg-surface p-10"><EmptyState icon={TriangleAlert} className="items-start text-left [&>span]:mx-0"><p className="eyebrow mt-4">Not deployed</p><h2 className="mt-3 text-[19px]">The marketplace has no address yet.</h2><p className="mt-2 max-w-[440px] text-[13px] leading-6 text-mute">Once deployed and configured, active listings render here directly from chain.</p><div className="mt-6"><Link href="/protocol" className="btn btn-secondary"><ScrollText size={14} aria-hidden="true" />Protocol status</Link></div></EmptyState></div>;
  if (state.error) return <div role="alert" className="mt-10 flex flex-wrap items-center gap-3 border border-line bg-surface px-5 py-4 text-[13px] text-gold"><span className="flex min-w-0 flex-1 items-center gap-2.5"><TriangleAlert size={16} aria-hidden="true" className="shrink-0" />{state.error}</span><button type="button" onClick={() => void refresh()} className="btn-secondary shrink-0 px-4 text-[12px]">Retry</button></div>;
  if (!state.rows.length) return <div className="mt-14 border border-line bg-surface p-10"><EmptyState icon={Store} className="items-start text-left [&>span]:mx-0"><p className="eyebrow mt-4">Live</p><h2 className="mt-3 text-[19px]">No listings in this scan.</h2><p className="mt-2 max-w-[440px] text-[13px] leading-6 text-mute">No active listings were found in the newest {max} scanned per marketplace; more may exist beyond the scan. Listings appear here when they are active on Base.</p><div className="mt-6 flex flex-wrap gap-3"><Link href="/mint" className="btn"><Sparkles size={14} aria-hidden="true" />Mint a piece</Link><Link href="/collections" className="btn btn-secondary"><LayoutGrid size={14} aria-hidden="true" />Browse collections</Link></div></EmptyState></div>;

  return <>
    <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Filter listings by collection category">
      {filters.map((f) => { const CategoryIcon = categoryIcon(f); return <button key={f} type="button" onClick={() => setLocalFilter(f)} className={"inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12px] " + (localFilter === f ? "border-line-strong bg-paper/[.06] text-paper" : "border-line text-mute")} aria-pressed={localFilter === f}><CategoryIcon size={14} aria-hidden="true" />{f}</button>; })}
      <p role="status" className="ml-auto num text-[12px] text-faint">{visibleRows.length} shown · {state.rows.length} in scan (newest {max} active listings scanned per marketplace; more may exist beyond the scan)</p>
    </div>
    <p className="mt-3 max-w-[720px] text-[12px] leading-5 text-faint">
      Buying pays the listed price plus Base network gas. A marketplace fee
      and the creator royalty are deducted from the seller&apos;s
      proceeds, not added to your price — but check the collection&apos;s royalty first: set
      sufficiently high, it can make a sale fail to settle. Repriced/cancelled listings also cost gas.
    </p>
    {notice ? <div role="status" className="mt-5 border border-line bg-surface px-4 py-3 text-sm break-all">{notice}{transactionHash ? <a className="link-underline ml-2 inline-flex min-h-11 items-center gap-1" href={"https://basescan.org/tx/" + transactionHash} target="_blank" rel="noreferrer">View transaction<ExternalLink size={14} aria-hidden="true" /></a> : null}{unknownOutcome !== null ? <button type="button" onClick={() => setUnknownOutcome(null)} className="ml-2 inline-flex min-h-11 items-center rounded-full border border-line px-3.5 text-[11px] text-paper">I checked BaseScan — unlock</button> : null}</div> : null}
    {visibleRows.length === 0 ? <EmptyState icon={SearchX} className="mt-8 border border-line px-5 py-8"><p className="mt-3 text-sm text-mute">No listings in this category.</p><button type="button" onClick={() => setLocalFilter("All")} className="btn-secondary mt-4 px-4 text-[12px]">Show all categories</button></EmptyState> : <ul className="mt-8 divide-y divide-line border border-line">
      {visibleRows.map((row) => <li key={row.marketplace.toLowerCase() + ":" + row.listingId} className="flex flex-wrap items-center gap-4 px-5 py-4">
        <div className="min-w-[180px] flex-1"><Link href={"/items/" + encodeURIComponent(row.collection.toLowerCase() + ":" + row.tokenId) + "/"} className="inline-flex min-h-11 items-center break-words text-[13px] font-medium text-paper hover:underline">{row.collectionName} · #{row.tokenId}</Link><p className="mt-1 font-mono text-[11px] text-faint">seller {shortAddress(row.seller)} · {row.category || "Uncategorized"}</p></div>
        <p className="num inline-flex items-center gap-1.5 text-[13px] text-paper"><Tag size={14} aria-hidden="true" className="text-faint" />{formatPaymentAmount(BigInt(row.priceAmount), row.paymentToken)} <span className="text-[11px] font-normal text-faint">+ gas</span></p>
        <div className="flex flex-wrap items-center gap-3">
          {account?.toLowerCase() === row.seller.toLowerCase()
            ? <span className="text-[12px] text-faint">Your listing</span>
            : <button type="button" disabled={busyId !== null || unknownOutcome !== null || row.paymentSymbol === null} title={row.paymentSymbol === null ? unknownPaymentTokenReason(null, row.paymentToken) ?? undefined : undefined} onClick={() => void send("buy", row)} className="btn text-[12px] disabled:opacity-50">{busyId === row.marketplace.toLowerCase() + ":" + row.listingId ? <><Loader2 size={14} aria-hidden="true" className="animate-spin" />Buying…</> : row.paymentSymbol === null ? <><TriangleAlert size={14} aria-hidden="true" />Unknown token — blocked</> : <><ShoppingBag size={14} aria-hidden="true" />Buy</>}</button>}
          {account?.toLowerCase() === row.seller.toLowerCase() ? <div className="flex flex-wrap gap-2">
            <input aria-label={"New listing price in " + (row.paymentSymbol ?? "token")} placeholder={"New price (" + (row.paymentSymbol ?? "token") + ")"} value={priceInputs[row.marketplace.toLowerCase() + ":" + row.listingId] ?? ""} onChange={(e) => setPriceInputs((v) => ({ ...v, [row.marketplace.toLowerCase() + ":" + row.listingId]: e.target.value }))} className="focus-ring h-11 w-36 rounded-lg border border-line bg-surface px-3 py-1 text-[13px] text-paper" />
            <button type="button" disabled={busyId !== null || unknownOutcome !== null || !priceInputs[row.marketplace.toLowerCase() + ":" + row.listingId]} onClick={() => void send("updatePrice", row, priceInputs[row.marketplace.toLowerCase() + ":" + row.listingId])} className="btn-secondary text-xs"><Pencil size={14} aria-hidden="true" />Reprice</button>
            <button type="button" disabled={busyId !== null || unknownOutcome !== null} onClick={() => void send("cancel", row)} className="btn-secondary text-xs"><Ban size={14} aria-hidden="true" />Cancel listing</button>
          </div> : null}
          <a href={`https://basescan.org/address/${row.collection}`} target="_blank" rel="noreferrer" className="focus-ring inline-flex min-h-11 items-center gap-1.5 text-[12px] text-mute hover:text-paper">Contract <ExternalLink size={14} aria-hidden="true" /></a>
          {safeMetadataHref(row.tokenURI) ? <a href={safeMetadataHref(row.tokenURI)} target="_blank" rel="noreferrer" className="focus-ring inline-flex min-h-11 items-center gap-1.5 text-[12px] text-mute hover:text-paper">Metadata <ExternalLink size={14} aria-hidden="true" /></a> : null}
        </div>
      </li>)}
    </ul>}
  </>;
}
