"use client";

/**
 * Portfolio: the account's EVM Wallet — one wallet across every supported
 * EVM chain and Bitcoin.
 *
 * ONE EVM address works on each of those chains below; the account wallet also
 * holds Bitcoin at its Bitcoin address. Both are one wallet: one balance
 * list (grouped and filterable by chain, with the total in one place), one
 * Receive (network picker covering every EVM chain and Bitcoin), one Send
 * (any asset, BTC included), one recovery section, and the trade page.
 * The legacy device wallet is kept below, recovery-only.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { formatUnits, parseUnits } from "ethers";
import { ArrowLeftRight, Check, Copy, Download, ExternalLink, Eye, EyeOff, History, Loader2, QrCode, RefreshCw, Search, Send } from "lucide-react";
import Link from "next/link";
import { WalletPanel } from "@/components/account/wallet-panel";
import { EmbeddedWalletSetup } from "@/components/account/embedded-wallet-setup";
import { WalletActivity } from "@/components/account/wallet-activity";
import { ApprovalsManager } from "@/components/account/approvals-manager";
import { NftHoldings } from "@/components/account/nft-holdings";
import { WalletButtons } from "@/components/account/wallet-buttons";
import { WalletRecovery } from "@/components/account/wallet-recovery";
import { WalletSend, type WalletSendAsset } from "@/components/account/wallet-send";
import { shortAddress, useWallet } from "@/components/account/wallet-provider";
import { WalletAvatar } from "@/components/account/wallet-avatar";
import { AddressQr } from "@/components/account/address-qr";
import { NetworkPicker } from "@/components/account/network-picker";
import { networksForToken, receiveTokenOptions } from "@/lib/wallet/network-picker";
import { chainTokens } from "@/lib/chains";
import { TokenIcon } from "@/components/ui/token-icon";
import { ChainIcon } from "@/components/ui/chain-icon";
import {
  BITCOIN_CHAIN_ID,
  BITCOIN_EXPLORER,
  BITCOIN_LOGO,
  BITCOIN_TOKEN_ADDRESS,
  EVM_CHAINS,
  chainKeyForId,
  chainNameForId,
  explorerAddressUrl,
  type ChainKey,
} from "@/lib/chains";
import {
  formatBtc,
  mapWithConcurrency,
  readBitcoinBalance,
  readChainHoldings,
  readChainTokenBalances,
  type BitcoinAddressStats,
  type ChainHoldings,
} from "@/lib/wallet/multichain";
import {
  fetchPortfolioPrices,
  portfolioTotal,
  priceKey,
  priceUpdatedLabel,
  type PortfolioPrices,
  type PortfolioTotalRow,
} from "@/lib/wallet/prices";
import {
  addCustomToken,
  loadCustomTokens,
  removeCustomToken,
  saveCustomTokens,
  type CustomToken,
} from "@/lib/wallet/custom-tokens";
import { readToken } from "@/lib/wallet/assets";
import { getChainProvider } from "@/lib/rpc";
import { bip21Uri, eip681Uri } from "@/lib/wallet/send-helpers";
import { truncateDecimal } from "@/lib/wallet/trader-safety";
import { NATIVE_ETH, tokenBySlug, tokenPagePath } from "@/lib/tokens";
import { formatTokenPrice, formatUsdValue, priceFor, useTokenPrices, usdValue } from "@/lib/token-prices";
import { LiveIndicator, LivePrice } from "@/components/market/live-price";

type Loaded = { state: "loading" } | { state: "ready"; data: ChainHoldings } | { state: "failed"; error: string };

function tokenAmount(raw: bigint, decimals: number): string {
  return truncateDecimal(formatUnits(raw, decimals), 6);
}

export default function AppWallet() {
  const {
    account,
    activeName,
    chainId,
    bitcoinAddress,
    bitcoinUnavailable,
    isEmbeddedWallet,
    error: walletError,
  } = useWallet();
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [holdings, setHoldings] = useState<Record<number, Loaded>>({});
  const [refreshing, setRefreshing] = useState(false);
  const [bitcoin, setBitcoin] = useState<{ state: "idle" | "loading" | "ready" | "failed"; stats?: BitcoinAddressStats; error?: string }>({ state: "idle" });
  const [chainFilter, setChainFilter] = useState<"all" | number>("all");
  const [receiveChain, setReceiveChain] = useState<number>(1);
  const [receiveToken, setReceiveToken] = useState<string>("ETH");
  const [receiveCopied, setReceiveCopied] = useState(false);
  const [receiveQr, setReceiveQr] = useState(false);
  const [receiveAmount, setReceiveAmount] = useState("");
  const [btcCopied, setBtcCopied] = useState(false);
  const [prices, setPrices] = useState<PortfolioPrices | null>(null);
  const [customTokens, setCustomTokens] = useState<CustomToken[]>([]);
  const [customBalances, setCustomBalances] = useState<Record<string, bigint | null>>({});
  const [importChain, setImportChain] = useState<number>(1);
  const [importAddress, setImportAddress] = useState("");
  const [importBusy, setImportBusy] = useState(false);
  const [importFailure, setImportFailure] = useState<string | null>(null);
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const [tab, setTab] = useState<"assets" | "nfts" | "activity">("assets");
  // Send/Receive live behind their buttons only — never always expanded.
  const [openPanel, setOpenPanel] = useState<"send" | "receive" | null>(null);
  const [assetSearch, setAssetSearch] = useState("");
  const [showZero, setShowZero] = useState(false);
  const [hideBalance, setHideBalance] = useState(false);
  const priceFeed = useTokenPrices();
  const generation = useRef(0);
  const previousAccount = useRef<string | null>(account);

  function togglePanel(panel: "send" | "receive") {
    setOpenPanel((current) => {
      const next = current === panel ? null : panel;
      if (next) {
        requestAnimationFrame(() => {
          document.getElementById("wallet-" + next)?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      }
      return next;
    });
  }

  useEffect(() => {
    if (previousAccount.current !== account) {
      previousAccount.current = account;
      generation.current += 1;
      queueMicrotask(() => {
        setHoldings({});
        setBitcoin({ state: "idle" });
        setCopied(false);
        setReceiveCopied(false);
        setShowQr(false);
        setReceiveQr(false);
        setChainFilter("all");
        setReceiveChain(1);
        setReceiveAmount("");
        setCustomTokens(account ? loadCustomTokens(account) : []);
        setCustomBalances({});
        setImportFailure(null);
        setImportNotice(null);
        setTab("assets");
        setOpenPanel(null);
        setAssetSearch("");
        setShowZero(false);
      });
    }
  }, [account]);

  const loadAll = useCallback(async () => {
    if (!account) {
      setHoldings({});
      return;
    }
    const current = generation.current;
    setRefreshing(true);
    setHoldings((prev) => {
      const next: Record<number, Loaded> = { ...prev };
      for (const chain of EVM_CHAINS) next[chain.chainId] = { state: "loading" };
      return next;
    });
    await mapWithConcurrency(EVM_CHAINS, 4, async (chain) => {
      try {
        const data = await readChainHoldings(account, chain.chainId);
        if (generation.current !== current) return;
        setHoldings((prev) => ({ ...prev, [chain.chainId]: { state: "ready", data } }));
      } catch (cause) {
        if (generation.current !== current) return;
        setHoldings((prev) => ({
          ...prev,
          [chain.chainId]: { state: "failed", error: cause instanceof Error ? cause.message : "Could not read " + chain.name + " balances." },
        }));
      }
    });
    if (generation.current === current) setRefreshing(false);
  }, [account]);

  useEffect(() => {
    queueMicrotask(() => void loadAll());
  }, [loadAll]);

  const loadBitcoin = useCallback(async () => {
    if (!bitcoinAddress) {
      setBitcoin({ state: "idle" });
      return;
    }
    const current = generation.current;
    setBitcoin({ state: "loading" });
    try {
      const stats = await readBitcoinBalance(bitcoinAddress);
      if (generation.current !== current) return;
      setBitcoin({ state: "ready", stats });
    } catch (cause) {
      if (generation.current !== current) return;
      setBitcoin({ state: "failed", error: cause instanceof Error ? cause.message : "Could not read the Bitcoin balance." });
    }
  }, [bitcoinAddress]);

  useEffect(() => {
    queueMicrotask(() => void loadBitcoin());
  }, [loadBitcoin]);

  useEffect(() => {
    queueMicrotask(() => setCustomTokens(account ? loadCustomTokens(account) : []));
  }, [account]);

  const loadPrices = useCallback(async (force = false) => {
    if (!account) return;
    const current = generation.current;
    try {
      const next = await fetchPortfolioPrices(
        customTokens.map((token) => ({ chainId: token.chainId, address: token.address, symbol: token.symbol })),
        force,
      );
      if (generation.current === current) setPrices(next);
    } catch {
      // fetchPortfolioPrices already converts source failures into an
      // honest stale/empty state; nothing else to surface here.
    }
  }, [account, customTokens]);

  useEffect(() => {
    queueMicrotask(() => void loadPrices());
  }, [loadPrices]);

  const loadCustomBalances = useCallback(async () => {
    if (!account || !customTokens.length) {
      setCustomBalances({});
      return;
    }
    const current = generation.current;
    const byChain = new Map<number, CustomToken[]>();
    for (const token of customTokens) {
      byChain.set(token.chainId, [...(byChain.get(token.chainId) ?? []), token]);
    }
    const next: Record<string, bigint | null> = {};
    await Promise.all([...byChain.entries()].map(async ([chainId, tokens]) => {
      try {
        const balances = await readChainTokenBalances(
          chainId,
          tokens.map((token) => ({
            chainId, symbol: token.symbol, name: token.name, address: token.address,
            decimals: token.decimals, logo: "", verificationStatus: "verified" as const,
          })),
          account,
        );
        tokens.forEach((token, index) => {
          next[chainId + ":" + token.address.toLowerCase()] = balances[index] ?? null;
        });
      } catch {
        tokens.forEach((token) => {
          next[chainId + ":" + token.address.toLowerCase()] = null;
        });
      }
    }));
    if (generation.current === current) setCustomBalances(next);
  }, [account, customTokens]);

  useEffect(() => {
    queueMicrotask(() => void loadCustomBalances());
  }, [loadCustomBalances]);

  /** Refresh everything: EVM balances, Bitcoin, custom tokens and prices. */
  const refreshAll = useCallback(async () => {
    await Promise.all([loadAll(), loadBitcoin(), loadCustomBalances(), loadPrices(true)]);
  }, [loadAll, loadBitcoin, loadCustomBalances, loadPrices]);

  async function importCustomToken() {
    if (!account || importBusy) return;
    setImportBusy(true);
    setImportFailure(null);
    setImportNotice(null);
    try {
      const address = importAddress.trim();
      if (!/^0x[0-9a-fA-F]{40}$/.test(address) || /^0x0{40}$/i.test(address)) {
        throw new Error("Enter a valid token contract address (not the zero address).");
      }
      const chainName = chainNameForId(importChain);
      const provider = getChainProvider(importChain);
      const code = await provider.getCode(address).catch(() => {
        throw new Error("Could not read " + chainName + " right now (RPC failure), so the token was not imported. Try again in a moment.");
      });
      if (!code || code === "0x") {
        throw new Error("No contract exists at that address on " + chainName + ", so it cannot be a token there. Check the network and full address.");
      }
      // Validated onchain: name/symbol/decimals/balance must all answer.
      const token = await readToken(address, account, provider as unknown as Parameters<typeof readToken>[2])
        .catch(() => {
          throw new Error("That contract did not answer as an ERC-20 on " + chainName + " (name/symbol/decimals/balance), so it was not imported.");
        });
      const next = addCustomToken(customTokens, {
        chainId: importChain,
        address: token.address,
        symbol: token.symbol,
        name: token.name,
        decimals: token.decimals,
      });
      if (!next) throw new Error("Custom token limit reached (50). Remove one before importing another.");
      if (next === customTokens) {
        setImportNotice(token.symbol + " on " + chainName + " is already in your wallet list.");
      } else {
        setCustomTokens(saveCustomTokens(account, next));
        setImportNotice(
          "Imported " + token.symbol + " (" + token.name + ") on " + chainName +
          ". Custom tokens are unverified — confirm the full contract address before sending or trading.",
        );
      }
      setImportAddress("");
    } catch (cause) {
      setImportFailure(cause instanceof Error ? cause.message : "Import failed. Nothing was added.");
    } finally {
      setImportBusy(false);
    }
  }

  function removeImported(token: CustomToken) {
    if (!account) return;
    setCustomTokens(saveCustomTokens(account, removeCustomToken(customTokens, token.chainId, token.address)));
  }

  async function copyText(value: string, onCopied: (ok: boolean) => void) {
    try {
      await navigator.clipboard.writeText(value);
      onCopied(true);
      window.setTimeout(() => onCopied(false), 2000);
    } catch {
      onCopied(false);
      setCopyFailed(true);
    }
  }

  const basePrice = priceFor(priceFeed, NATIVE_ETH);
  const currentChainName = chainId === null ? "network unknown" : chainNameForId(chainId);
  const currentChainKey = chainId === null ? null : chainKeyForId(chainId);

  const priceUsdFor = (priceChainId: number, address: string): number | null => {
    const row = prices?.prices[priceKey(priceChainId, address)];
    if (row) return row.priceUsd;
    // Base curated feed is the live fallback for Base assets.
    if (priceChainId === 8453) return priceFor(priceFeed, address)?.priceUsd ?? null;
    return null;
  };
  const btcPriceUsd = priceUsdFor(BITCOIN_CHAIN_ID, BITCOIN_TOKEN_ADDRESS);

  // Honest total: every chain/token/BTC row is priced, empty, or counted
  // unpriced (loading, failed, unread or no price). NFTs are excluded.
  const totalRows: PortfolioTotalRow[] = [];
  if (account) {
    for (const chain of EVM_CHAINS) {
      const loaded = holdings[chain.chainId];
      if (!loaded || loaded.state === "loading") {
        totalRows.push({ raw: null, decimals: 18, priceUsd: null, loading: true });
        continue;
      }
      if (loaded.state === "failed") {
        totalRows.push({ raw: null, decimals: 18, priceUsd: null });
        continue;
      }
      for (const { token, raw } of loaded.data.tokens) {
        totalRows.push({
          raw,
          decimals: token.decimals,
          priceUsd: priceUsdFor(chain.chainId, token.address),
        });
      }
    }
    const curatedKeys = new Set<string>();
    for (const chain of EVM_CHAINS) {
      const loaded = holdings[chain.chainId];
      if (loaded?.state === "ready") {
        for (const { token } of loaded.data.tokens) curatedKeys.add(chain.chainId + ":" + token.address.toLowerCase());
      }
    }
    for (const token of customTokens) {
      const key = token.chainId + ":" + token.address.toLowerCase();
      if (curatedKeys.has(key)) continue; // already counted as curated
      const read = key in customBalances;
      totalRows.push({
        raw: read ? customBalances[key] : null,
        decimals: token.decimals,
        priceUsd: priceUsdFor(token.chainId, token.address),
        loading: !read,
      });
    }
    if (isEmbeddedWallet) {
      if (bitcoinAddress && bitcoin.state === "ready" && bitcoin.stats) {
        totalRows.push({ raw: bitcoin.stats.balanceSats, decimals: 8, priceUsd: btcPriceUsd });
      } else {
        // BTC address/balance not read yet (or unavailable): unknown,
        // never silently zero.
        totalRows.push({
          raw: null,
          decimals: 8,
          priceUsd: btcPriceUsd,
          loading: bitcoin.state === "loading" || bitcoin.state === "idle",
        });
      }
    }
  }
  const total = portfolioTotal(totalRows);
  const knownTotalUsd = total.knownUsd;
  // Known zeros are a known $0 total: show $0.00, never a dash, even
  // while other chains are still loading/failed (labelled below).
  const hasPriced = total.hasPriced || total.knownCount > 0;
  const hasUnpriced = !total.complete;

  const sendAssets: WalletSendAsset[] = [];
  if (account) {
    for (const chain of EVM_CHAINS) {
      const loaded = holdings[chain.chainId];
      if (loaded?.state !== "ready") continue;
      for (const { token, raw } of loaded.data.tokens) {
        if (raw === null || raw <= 0n) continue;
        sendAssets.push({
          key: chain.chainId + ":" + token.address,
          chainId: chain.chainId,
          address: token.address,
          symbol: token.symbol,
          name: token.name,
          decimals: token.decimals,
          logo: token.logo,
          balance: tokenAmount(raw, token.decimals),
          rawBalance: raw.toString(),
          priceUsd: priceUsdFor(chain.chainId, token.address),
        });
      }
    }
    for (const token of customTokens) {
      const raw = customBalances[token.chainId + ":" + token.address.toLowerCase()];
      if (raw === null || raw === undefined || raw <= 0n) continue;
      if (sendAssets.some((asset) => asset.chainId === token.chainId &&
          asset.address.toLowerCase() === token.address.toLowerCase())) continue;
      sendAssets.push({
        key: "custom:" + token.chainId + ":" + token.address,
        chainId: token.chainId,
        address: token.address,
        symbol: token.symbol,
        name: token.name + " (imported, unverified)",
        decimals: token.decimals,
        balance: tokenAmount(raw, token.decimals),
        rawBalance: raw.toString(),
        priceUsd: priceUsdFor(token.chainId, token.address),
      });
    }
    if (isEmbeddedWallet && bitcoinAddress) {
      sendAssets.push({
        key: "bitcoin:btc",
        chainId: BITCOIN_CHAIN_ID,
        address: BITCOIN_TOKEN_ADDRESS,
        symbol: "BTC",
        name: "Bitcoin",
        decimals: 8,
        logo: BITCOIN_LOGO,
        balance: bitcoin.state === "ready" && bitcoin.stats ? formatBtc(bitcoin.stats.balanceSats) : "—",
        rawBalance: bitcoin.state === "ready" && bitcoin.stats ? bitcoin.stats.balanceSats.toString() : undefined,
        priceUsd: btcPriceUsd,
      });
    }
  }

  // One asset list for the whole wallet, like a wallet home screen:
  // every held token across chains plus BTC, biggest value first.
  // Zero balances stay hidden unless asked for (native coin per chain
  // only, so the list never floods with tracked-but-unheld tokens);
  // imported tokens always show because the user chose them.
  type AssetRow = {
    key: string; symbol: string; name: string; chainId: number; chainName: string;
    chainKey: ChainKey; address: string; logo?: string; amountText: string;
    exactText: string; usd: number | null; raw: bigint | null; custom?: CustomToken;
  };
  const assetRows: AssetRow[] = [];
  if (account) {
    for (const chain of EVM_CHAINS) {
      if (chainFilter !== "all" && chainFilter !== chain.chainId) continue;
      const loaded = holdings[chain.chainId];
      if (loaded?.state !== "ready") continue;
      for (const { token, raw } of loaded.data.tokens) {
        if (raw === null) continue;
        const isNative = token.address.toLowerCase() === chain.nativeTokenAddress.toLowerCase();
        if (raw === 0n && !(showZero && isNative)) continue;
        const price = priceUsdFor(chain.chainId, token.address);
        assetRows.push({
          key: chain.chainId + ":" + token.address,
          symbol: token.symbol, name: token.name, chainId: chain.chainId,
          chainName: chain.name, chainKey: chain.key, address: token.address,
          logo: token.logo,
          amountText: tokenAmount(raw, token.decimals),
          exactText: formatUnits(raw, token.decimals),
          usd: raw === 0n ? 0 : price !== null ? Number(formatUnits(raw, token.decimals)) * price : null,
          raw,
        });
      }
    }
    for (const token of customTokens) {
      if (chainFilter !== "all" && chainFilter !== token.chainId) continue;
      if (assetRows.some((row) => row.chainId === token.chainId &&
          row.address.toLowerCase() === token.address.toLowerCase())) continue;
      const raw = customBalances[token.chainId + ":" + token.address.toLowerCase()] ?? null;
      const price = priceUsdFor(token.chainId, token.address);
      assetRows.push({
        key: "custom:" + token.chainId + ":" + token.address,
        symbol: token.symbol, name: token.name + " · imported, unverified",
        chainId: token.chainId, chainName: chainNameForId(token.chainId),
        chainKey: chainKeyForId(token.chainId) ?? "base", address: token.address,
        amountText: raw === null ? "—" : tokenAmount(raw, token.decimals),
        exactText: raw === null ? "unknown" : formatUnits(raw, token.decimals),
        usd: raw === 0n ? 0 : raw !== null && raw > 0n && price !== null
          ? Number(formatUnits(raw, token.decimals)) * price : null,
        raw, custom: token,
      });
    }
    if (isEmbeddedWallet && bitcoinAddress && (chainFilter === "all" || chainFilter === BITCOIN_CHAIN_ID)) {
      const sats = bitcoin.state === "ready" && bitcoin.stats ? bitcoin.stats.balanceSats : null;
      if (sats === null || sats > 0n || showZero) {
        assetRows.push({
          key: "bitcoin:btc", symbol: "BTC", name: "Bitcoin",
          chainId: BITCOIN_CHAIN_ID, chainName: "Bitcoin", chainKey: "bitcoin",
          address: BITCOIN_TOKEN_ADDRESS, logo: BITCOIN_LOGO,
          amountText: sats === null ? "—" : formatBtc(sats),
          exactText: sats === null ? "unknown" : formatBtc(sats),
          usd: sats === 0n ? 0 : sats !== null && btcPriceUsd !== null
            ? Number(sats) / 1e8 * btcPriceUsd : null,
          raw: sats,
        });
      }
    }
  }
  assetRows.sort((a, b) =>
    (b.usd ?? -1) - (a.usd ?? -1) || a.symbol.localeCompare(b.symbol));
  const assetQuery = assetSearch.trim().toLowerCase();
  const visibleAssets = assetQuery
    ? assetRows.filter((row) =>
        row.symbol.toLowerCase().includes(assetQuery) ||
        row.name.toLowerCase().includes(assetQuery) ||
        row.chainName.toLowerCase().includes(assetQuery))
    : assetRows;
  const heldAssetCount = assetRows.filter((row) => row.raw !== null && row.raw > 0n).length;
  const chainsLoading = EVM_CHAINS.some((chain) => {
    const loaded = holdings[chain.chainId];
    return !loaded || loaded.state === "loading";
  });
  const chainsFailed = EVM_CHAINS.filter((chain) => holdings[chain.chainId]?.state === "failed").length;

  const visibleChains = EVM_CHAINS.filter((chain) => chainFilter === "all" || chainFilter === chain.chainId);
  const showBitcoinGroup = chainFilter === "all" || chainFilter === BITCOIN_CHAIN_ID;
  const receiveNetworks = networksForToken(receiveToken);
  const receiveChainEffective = receiveNetworks.some((n) => n.chainId === receiveChain)
    ? receiveChain
    : receiveNetworks[0]?.chainId ?? 1;
  const receiveTokenEntry = chainTokens(receiveChainEffective).find(
    (token) => token.symbol === receiveToken);
  const receiveIsBitcoin = receiveChainEffective === BITCOIN_CHAIN_ID;
  const receiveAddress = receiveIsBitcoin ? bitcoinAddress : account;
  const receiveLabel = receiveIsBitcoin ? "Bitcoin" : chainNameForId(receiveChainEffective);

  return (
    <main className="mx-auto w-full max-w-[620px]">
      <h1 className="sr-only">Wallet</h1>
      <section aria-label="EVM Wallet" className="card rounded-2xl p-5 sm:p-6">
        {account ? (
          <>
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <WalletAvatar address={account} size={40} />
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-semibold text-paper">{activeName || "EVM Wallet"}</p>
                  <button
                    type="button"
                    onClick={() => void copyText(account, setCopied)}
                    title={account}
                    aria-label={"Copy wallet address " + account}
                    className="focus-ring mt-0.5 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-mute transition hover:text-paper"
                  >
                    {shortAddress(account)}
                    {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                    {copied ? "Copied" : null}
                  </button>
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[11px] text-body">
                {currentChainKey ? <ChainIcon chain={currentChainKey} size={14} /> : null}
                {currentChainName}
              </span>
            </div>

            <div className="mt-5 text-center">
              <p className="text-[11px] uppercase tracking-[.18em] text-faint">Total balance</p>
              <div className="mt-1 flex items-center justify-center gap-2">
                <p className="num text-[34px] font-semibold leading-tight text-paper" aria-live="polite">
                  {hideBalance ? "••••••" : hasPriced ? "≈ " + formatUsdValue(knownTotalUsd) : chainsLoading ? "…" : "—"}
                </p>
                <button
                  type="button"
                  onClick={() => setHideBalance((value) => !value)}
                  aria-pressed={hideBalance}
                  aria-label={hideBalance ? "Show balance" : "Hide balance"}
                  className="focus-ring grid h-11 w-11 place-items-center rounded-full text-mute transition hover:text-paper"
                >
                  {hideBalance ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                </button>
              </div>
              <p className="mx-auto mt-1 max-w-[440px] text-[11px] leading-5 text-mute">
                {hasUnpriced
                  ? "Priced assets only — " + total.unpricedCount + " balance/price read(s) loading, failed or unpriced, so the true total may be higher. NFTs are not included."
                  : "All held token and Bitcoin balances priced. NFTs are not included."}
              </p>
            </div>

            <nav aria-label="Wallet actions" className="mt-5 grid grid-cols-4 gap-2">
              {([
                { label: "Send", panel: "send" as const, icon: Send },
                { label: "Receive", panel: "receive" as const, icon: Download },
              ]).map((action) => (
                <button
                  key={action.label}
                  type="button"
                  aria-expanded={openPanel === action.panel}
                  aria-controls={"wallet-" + action.panel}
                  onClick={() => togglePanel(action.panel)}
                  className="focus-ring flex min-h-11 flex-col items-center gap-1.5 rounded-2xl py-2 text-[12px] font-medium text-paper transition hover:bg-paper/[.06]"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-paper text-ink">
                    <action.icon size={17} aria-hidden="true" />
                  </span>
                  {action.label}
                </button>
              ))}
              <Link
                href="/trade/"
                className="focus-ring flex min-h-11 flex-col items-center gap-1.5 rounded-2xl py-2 text-[12px] font-medium text-paper transition hover:bg-paper/[.06]"
              >
                <span className="grid h-11 w-11 place-items-center rounded-full bg-paper text-ink">
                  <ArrowLeftRight size={17} aria-hidden="true" />
                </span>
                Swap
              </Link>
              <button
                type="button"
                onClick={() => {
                  setTab("activity");
                  document.getElementById("wallet-tabs")?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className="focus-ring flex min-h-11 flex-col items-center gap-1.5 rounded-2xl py-2 text-[12px] font-medium text-paper transition hover:bg-paper/[.06]"
              >
                <span className="grid h-11 w-11 place-items-center rounded-full bg-paper text-ink">
                  <History size={17} aria-hidden="true" />
                </span>
                Activity
              </button>
            </nav>

            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => void refreshAll()}
                disabled={refreshing}
                className="btn-secondary disabled:opacity-60"
              >
                <RefreshCw size={13} aria-hidden="true" className={refreshing ? "animate-spin" : undefined} />
                Refresh
              </button>
              <button
                type="button"
                onClick={() => setShowQr((value) => !value)}
                aria-expanded={showQr}
                aria-controls="wallet-address-qr"
                className="btn-secondary"
              >
                <QrCode size={13} aria-hidden="true" /> {showQr ? "Hide QR" : "Show QR"}
              </button>
              <a
                className="btn-secondary"
                href={explorerAddressUrl(chainId ?? 1, account)}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink size={13} aria-hidden="true" /> {currentChainName} explorer
              </a>
            </div>
            {showQr ? (
              <div id="wallet-address-qr" className="mt-4 border-t border-line pt-4">
                <AddressQr value={account} label="Scan to send on an EVM chain PLUCO supports" />
              </div>
            ) : null}
            {copyFailed ? (
              <p role="alert" className="mt-2 text-[11px] leading-5 text-gold">
                Copy is unavailable in this browser. The full address is in Receive below — select it to copy manually.
              </p>
            ) : null}
            {walletError ? (
              <p role="alert" className="mt-2 text-[12px] leading-5 text-gold">{walletError}</p>
            ) : null}
          </>
        ) : (
          <>
            <h2 className="text-[16px] font-semibold text-paper">Log in or sign up</h2>
            <p className="mt-1.5 text-[12.5px] leading-6 text-mute">
              Continue with email, Google or a passkey and an EVM Wallet is created for you — one wallet holding every
              supported EVM-chain token plus Bitcoin, synced across devices. Or connect a wallet app.
            </p>
            <WalletButtons className="mt-4" />
          </>
        )}
      </section>

      {account ? (
        <div id="wallet-tabs" className="mt-6 scroll-mt-24">
          <div role="tablist" aria-label="Wallet" className="grid grid-cols-3 gap-1 rounded-full border border-line bg-surface p-1">
            {([
              { id: "assets", label: "Assets" },
              { id: "nfts", label: "NFTs" },
              { id: "activity", label: "Activity" },
            ] as const).map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => setTab(item.id)}
                className={"focus-ring min-h-11 rounded-full text-[13px] font-medium transition " +
                  (tab === item.id ? "bg-paper text-ink" : "text-mute hover:text-paper")}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {account && tab === "assets" ? (
        <section aria-label="Balances" className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[16px] font-semibold text-paper">Assets</h2>
            <LiveIndicator feed={priceFeed} />
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-line bg-surface px-3">
              <Search size={14} aria-hidden="true" className="shrink-0 text-faint" />
              <span className="sr-only">Search assets</span>
              <input
                value={assetSearch}
                onChange={(event) => setAssetSearch(event.target.value)}
                placeholder="Search assets"
                autoComplete="off"
                className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-paper outline-none placeholder:text-mute"
              />
            </label>
            <label className="grid gap-1 text-[11px] text-mute">
              <span className="sr-only">Chain</span>
              <select
                value={String(chainFilter)}
                onChange={(event) => setChainFilter(event.target.value === "all" ? "all" : Number(event.target.value))}
                aria-label="Filter by chain"
                className="focus-ring h-11 rounded-full border border-line bg-surface px-3 py-2 text-[12px] text-paper"
              >
                <option value="all">All chains</option>
                <option value={String(BITCOIN_CHAIN_ID)}>Bitcoin</option>
                {EVM_CHAINS.map((chain) => (
                  <option key={chain.chainId} value={String(chain.chainId)}>{chain.name}</option>
                ))}
              </select>
            </label>
          </div>

          {visibleAssets.length ? (
            <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-surface px-4">
              {visibleAssets.map((row) => {
                const baseToken = row.chainId === 8453 ? tokenBySlug(row.symbol) : undefined;
                const hasPage = Boolean(baseToken && baseToken.address.toLowerCase() === row.address.toLowerCase());
                const inner = (
                  <>
                    <span className="flex min-w-0 items-center gap-3">
                      <TokenIcon symbol={row.symbol} address={row.address} size={36} chain={row.chainKey} logoUrl={row.logo} unverified={Boolean(row.custom)} />
                      <span className="min-w-0">
                        <span className="block truncate text-[14px] font-medium text-paper">{row.symbol}</span>
                        <span className="flex items-center gap-1 truncate text-[11px] text-mute">
                          <ChainIcon chain={row.chainKey} size={11} /> {row.chainName}
                          {row.name && row.name !== row.symbol ? <span className="truncate">· {row.name}</span> : null}
                        </span>
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="num block text-[14px] text-paper" title={row.exactText + " " + row.symbol + " (exact)"}>
                        {hideBalance ? "••••" : row.amountText + " " + row.symbol}
                      </span>
                      <span className="num block text-[11px] text-mute">
                        {hideBalance ? "••••" : row.usd !== null ? "≈ " + formatUsdValue(row.usd) : row.raw !== null && row.raw > 0n ? "USD price unavailable" : ""}
                      </span>
                    </span>
                  </>
                );
                return (
                  <li key={row.key}>
                    {hasPage && baseToken ? (
                      <Link href={tokenPagePath(baseToken)} aria-label={row.symbol + " price and data"} className="flex min-h-11 items-center justify-between gap-3 py-3">
                        {inner}
                      </Link>
                    ) : (
                      <div className="flex min-h-11 items-center justify-between gap-3 py-3">{inner}</div>
                    )}
                    {row.custom ? (
                      <button
                        type="button"
                        onClick={() => removeImported(row.custom as CustomToken)}
                        className="mb-2 inline-flex min-h-11 items-center text-[11px] text-mute underline underline-offset-4 hover:text-paper"
                      >
                        Remove import
                      </button>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          ) : chainsLoading ? (
            <div role="status" aria-label="Reading balances" className="mt-3 grid gap-2">
              {[0, 1, 2].map((i) => (
                <div key={i} aria-hidden="true" className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3">
                  <span className="h-9 w-9 animate-pulse rounded-full bg-surface-2" />
                  <span className="grid flex-1 gap-1.5">
                    <span className="h-3 w-20 animate-pulse rounded bg-surface-2" />
                    <span className="h-2.5 w-28 animate-pulse rounded bg-surface-2" />
                  </span>
                  <span className="h-3 w-16 animate-pulse rounded bg-surface-2" />
                </div>
              ))}
              <p className="text-[12px] text-mute">Reading balances across chains…</p>
            </div>
          ) : assetQuery ? (
            <p role="status" className="mt-3 rounded-2xl border border-line bg-surface p-5 text-[13px] text-mute">
              No assets match “{assetSearch.trim()}”.
            </p>
          ) : (
            <div className="mt-3 rounded-2xl border border-line bg-surface p-6 text-center">
              <p className="text-[15px] font-semibold text-paper">No crypto yet</p>
              <p className="mx-auto mt-1.5 max-w-[380px] text-[12.5px] leading-6 text-mute">
                Your wallet is ready. Receive crypto to your address, or swap into a token — balances appear here.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button type="button" aria-expanded={openPanel === "receive"} aria-controls="wallet-receive" onClick={() => togglePanel("receive")} className="btn inline-flex min-h-11 items-center gap-1.5 px-4 text-[13px]">
                  <Download size={14} aria-hidden="true" /> Receive
                </button>
                <Link href="/trade/" className="btn-secondary inline-flex min-h-11 items-center gap-1.5 px-4 text-[13px]">
                  <ArrowLeftRight size={14} aria-hidden="true" /> Swap
                </Link>
              </div>
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowZero((value) => !value)}
              aria-pressed={showZero}
              className="focus-ring inline-flex min-h-11 items-center text-[12px] text-mute underline underline-offset-4 hover:text-paper"
            >
              {showZero ? "Hide zero balances" : "Show zero balances"}
            </button>
            <p className="text-[11px] text-faint">
              {heldAssetCount} held asset{heldAssetCount === 1 ? "" : "s"}
              {chainsFailed ? " · " + chainsFailed + " chain read(s) failed — unknown, not zero" : ""}
            </p>
          </div>
          <p className="mt-1 text-[11px] leading-5 text-faint">
            {prices && prices.updatedAt
              ? "Prices from CoinGecko and DexScreener, updated " + (priceUpdatedLabel(prices.updatedAt) ?? "") +
                (prices.stale ? " (stale — the latest refresh failed, showing last-known prices)" : "") + "."
              : "Reading prices from CoinGecko and DexScreener…"}
            {prices?.failures.length ? " " + prices.failures.join("; ") + "." : ""}
          </p>

          <details className="group mt-4 rounded-2xl border border-line bg-surface">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-[13px] font-medium text-paper">
              Balances by network
              <span className="text-[11px] font-normal text-mute">every chain, native coin and tracked tokens</span>
            </summary>
            <div className="px-4 pb-4">
          <div className="mt-4 grid gap-4">
            {visibleChains.map((chain) => {
              const loaded = holdings[chain.chainId];
              const key = chain.key;
              const ready = loaded?.state === "ready" ? loaded.data : null;
              const nativeAddress = chain.nativeTokenAddress.toLowerCase();
              const nativeRow = ready?.tokens.find((row) => row.token.address.toLowerCase() === nativeAddress);
              const nativeFormatted = nativeRow?.raw != null ? formatUnits(nativeRow.raw, chain.nativeDecimals) : null;
              const nativePrice = priceUsdFor(chain.chainId, chain.nativeTokenAddress);
              const nativeUsd = nativeRow?.raw === 0n
                ? 0
                : nativeFormatted !== null && nativePrice !== null
                  ? Number(nativeFormatted) * nativePrice
                  : null;
              const tokenRows = (ready?.tokens ?? []).filter(
                (row) => row.token.address.toLowerCase() !== nativeAddress && row.raw !== null && row.raw > 0n,
              );
              return (
                <section key={chain.chainId} aria-label={chain.name + " balances"} className="rounded-2xl border border-line bg-surface p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="flex items-center gap-2 text-[14px] font-semibold text-paper">
                      <ChainIcon chain={key} size={18} /> {chain.name}
                    </p>
                    <a
                      href={explorerAddressUrl(chain.chainId, account)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-11 items-center gap-1 text-[11px] text-mute underline underline-offset-4 hover:text-paper"
                    >
                      Explorer <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  </div>
                  {loaded?.state === "loading" || !loaded ? (
                    <p role="status" className="mt-2 flex items-center gap-2 text-[12px] text-mute">
                      <Loader2 size={14} className="animate-spin" aria-hidden="true" /> Reading {chain.name} balances…
                    </p>
                  ) : loaded.state === "failed" ? (
                    <p role="alert" className="mt-2 text-[12px] leading-5 text-gold">{loaded.error}</p>
                  ) : (
                    <>
                      <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                        <TokenIcon symbol={chain.nativeSymbol} size={22} chain={key} logoUrl={chain.logo} />
                        <span className="num text-[18px] font-semibold text-paper">
                          {nativeRow?.raw != null ? tokenAmount(nativeRow.raw, chain.nativeDecimals) : "—"} {chain.nativeSymbol}
                        </span>
                        {chain.nativeSymbol === "ETH" ? (
                          <span className="text-[11px] text-mute">
                            1 ETH = <LivePrice price={basePrice} />
                          </span>
                        ) : null}
                        {nativeUsd !== null ? (
                          <span className="num text-[11px] text-mute">≈ {formatUsdValue(nativeUsd)}</span>
                        ) : nativeRow?.raw != null && nativeRow.raw > 0n ? (
                          <span className="text-[11px] text-faint">USD price unavailable</span>
                        ) : null}
                      </div>
                      {ready?.error ? <p role="alert" className="mt-2 text-[11px] leading-5 text-gold">{ready.error}</p> : null}
                      {tokenRows.length ? (
                        <ul className="mt-3 divide-y divide-line">
                          {tokenRows.map(({ token, raw }) => {
                            const value = raw as bigint;
                            const baseToken = chain.chainId === 8453 ? tokenBySlug(token.symbol) : undefined;
                            const hasPage = Boolean(baseToken && baseToken.address.toLowerCase() === token.address.toLowerCase());
                            const tokenPrice = priceUsdFor(chain.chainId, token.address);
                            const usd = tokenPrice !== null
                              ? Number(formatUnits(value, token.decimals)) * tokenPrice
                              : null;
                            return (
                              <li key={token.address} className="flex items-center justify-between gap-3 py-2.5">
                                <span className="flex min-w-0 items-center gap-2.5 text-[13px] text-paper">
                                  <TokenIcon symbol={token.symbol} address={token.address} size={30} chain={key} logoUrl={token.logo} />
                                  {hasPage && baseToken ? (
                                    <Link href={tokenPagePath(baseToken)} className="shrink-0 underline underline-offset-4" aria-label={token.symbol + " price and data"}>{token.symbol}</Link>
                                  ) : <span className="shrink-0">{token.symbol}</span>}
                                  <span title={token.name} className="min-w-0 break-words text-[11px] text-mute">{token.name}</span>
                                </span>
                                <span className="shrink-0 text-right">
                                  <span className="num block text-[13px] text-body" title={formatUnits(value, token.decimals) + " " + token.symbol + " (exact)"}>
                                    {tokenAmount(value, token.decimals)} {token.symbol}
                                  </span>
                                  {usd !== null
                                    ? <span className="num block text-[11px] text-mute">≈ {formatUsdValue(usd)}</span>
                                    : <span className="block text-[11px] text-faint">USD price unavailable</span>}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      ) : (
                        <p className="mt-3 text-[12px] text-mute">
                          {(ready?.tokens ?? []).some((row) => row.raw === null)
                            ? "Some " + chain.short + " token balances could not be read — unknown, not zero."
                            : <>No tracked {chain.short} tokens held. <Link href="/trade/" className="text-paper underline underline-offset-4">Trade on {chain.short}</Link></>}
                        </p>
                      )}
                      {customTokens.filter((token) => token.chainId === chain.chainId).length ? (
                        <ul className="mt-3 divide-y divide-line border-t border-line">
                          {customTokens.filter((token) => token.chainId === chain.chainId).map((token) => {
                            const raw = customBalances[token.chainId + ":" + token.address.toLowerCase()];
                            const tokenPrice = priceUsdFor(token.chainId, token.address);
                            const usd = raw === 0n
                              ? 0
                              : raw !== null && raw !== undefined && raw > 0n && tokenPrice !== null
                                ? Number(formatUnits(raw, token.decimals)) * tokenPrice
                                : null;
                            return (
                              <li key={token.address} className="flex items-center justify-between gap-3 py-2.5">
                                <span className="min-w-0 text-[13px] text-paper">
                                  {token.symbol}{" "}
                                  <span className="text-[11px] text-gold">imported · unverified</span>
                                  <span className="block break-all font-mono text-[10px] text-faint">{token.address}</span>
                                </span>
                                <span className="shrink-0 text-right">
                                  <span className="num block text-[13px] text-body">
                                    {raw === null || raw === undefined ? "—" : tokenAmount(raw, token.decimals)} {token.symbol}
                                  </span>
                                  {usd !== null
                                    ? <span className="num block text-[11px] text-mute">≈ {formatUsdValue(usd)}</span>
                                    : <span className="block text-[11px] text-faint">USD price unavailable</span>}
                                  <button
                                    type="button"
                                    onClick={() => removeImported(token)}
                                    className="mt-1 inline-flex min-h-11 items-center text-[11px] text-mute underline underline-offset-4 hover:text-paper"
                                  >
                                    Remove import
                                  </button>
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      ) : null}
                    </>
                  )}
                </section>
              );
            })}

            {showBitcoinGroup ? (
              <section aria-label="Bitcoin balances" className="rounded-2xl border border-line bg-surface p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-2 text-[14px] font-semibold text-paper">
                    <ChainIcon chain="bitcoin" size={18} /> Bitcoin
                  </p>
                  {bitcoinAddress ? (
                    <a href={BITCOIN_EXPLORER + "/address/" + bitcoinAddress} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 text-[11px] text-mute underline underline-offset-4 hover:text-paper">
                      Explorer <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
                {bitcoinAddress ? (
                  <>
                    <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <TokenIcon symbol="BTC" address={BITCOIN_TOKEN_ADDRESS} size={22} chain="bitcoin" logoUrl={BITCOIN_LOGO} />
                      <span className="num text-[18px] font-semibold text-paper">
                        {bitcoin.state === "ready" && bitcoin.stats
                          ? formatBtc(bitcoin.stats.balanceSats) + " BTC"
                          : bitcoin.state === "loading" ? "… BTC" : "— BTC"}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-5 text-mute">
                      {bitcoin.state === "ready" && bitcoin.stats
                        ? "Confirmed balance · " + bitcoin.stats.txCount + " transaction" + (bitcoin.stats.txCount === 1 ? "" : "s") + " · read from mempool.space"
                        : bitcoin.state === "failed"
                          ? (bitcoin.error || "Could not read the Bitcoin balance right now.")
                          : "Reading confirmed balance from mempool.space…"}
                    </p>
                    {bitcoin.state === "ready" && bitcoin.stats && bitcoin.stats.pendingSats !== null && bitcoin.stats.pendingSats !== 0n ? (
                      <p role="status" className="num mt-1 text-[11px] leading-5 text-gold">
                        {bitcoin.stats.pendingSats > 0n ? "+" : "−"}{formatBtc(bitcoin.stats.pendingSats > 0n ? bitcoin.stats.pendingSats : -bitcoin.stats.pendingSats)} BTC pending in the mempool
                        {bitcoin.stats.pendingTxCount ? " (" + bitcoin.stats.pendingTxCount + " unconfirmed transaction" + (bitcoin.stats.pendingTxCount === 1 ? "" : "s") + ")" : ""}
                        {" "}· total incl. pending {formatBtc(bitcoin.stats.totalBalanceSats)} BTC · only confirmed BTC can be sent
                      </p>
                    ) : null}
                    {bitcoin.state === "ready" && bitcoin.stats && bitcoin.stats.balanceSats >= 0n ? (
                      <p className="num mt-1 text-[11px] text-mute">
                        {bitcoin.stats.balanceSats === 0n
                          ? "≈ " + formatUsdValue(0)
                          : btcPriceUsd !== null
                          ? "≈ " + formatUsdValue(Number(bitcoin.stats.balanceSats) / 1e8 * btcPriceUsd) +
                            " · 1 BTC = " + formatTokenPrice(btcPriceUsd)
                          : "USD price unavailable"}
                      </p>
                    ) : null}
                    <p className="num mt-3 break-all text-[12px] text-paper">{bitcoinAddress}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button type="button" onClick={() => void copyText(bitcoinAddress, setBtcCopied)} className="btn-secondary inline-flex min-h-11 items-center gap-1.5 text-[12px]">
                        {btcCopied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                        {btcCopied ? "Copied" : "Copy BTC address"}
                      </button>
                      <button type="button" onClick={() => { setReceiveToken("BTC"); setReceiveChain(BITCOIN_CHAIN_ID); setReceiveQr(true); setOpenPanel("receive"); requestAnimationFrame(() => document.getElementById("wallet-receive")?.scrollIntoView({ behavior: "smooth", block: "start" })); }} className="btn-secondary inline-flex min-h-11 items-center gap-1.5 text-[12px]">
                        <QrCode size={13} aria-hidden="true" /> Receive BTC
                      </button>
                      <a href={BITCOIN_EXPLORER + "/address/" + bitcoinAddress} target="_blank" rel="noreferrer" className="btn-secondary inline-flex min-h-11 items-center gap-1.5 text-[12px]">
                        <ExternalLink size={13} aria-hidden="true" /> Mempool.space
                      </a>
                    </div>
                  </>
                ) : bitcoinUnavailable ? (
                  <p role="status" className="mt-2 text-[12px] leading-6 text-body">
                    Bitcoin is unavailable right now: the sign-in project does not have Bitcoin extended-chain wallets
                    enabled for this account. Your EVM assets are unaffected. Reloading the page retries.
                  </p>
                ) : isEmbeddedWallet ? (
                  <p className="mt-2 text-[12px] leading-6 text-mute">
                    Bitcoin is created automatically with your EVM Wallet. If it does not appear after a moment, reload
                    the page — your EVM assets are unaffected.
                  </p>
                ) : (
                  <p className="mt-2 text-[12px] leading-6 text-mute">
                    Bitcoin is part of the email, Google or passkey EVM Wallet. An external wallet app keeps custody on
                    its own chain; you can still buy BTC to a Bitcoin address from the trade page.
                  </p>
                )}
              </section>
            ) : null}
          </div>
            </div>
          </details>
        </section>
      ) : null}

      {account && tab === "nfts" ? (
        <section aria-label="NFT holdings" className="mt-5 rounded-2xl border border-line bg-surface p-5">
          <NftHoldings />
        </section>
      ) : null}

      {account && tab === "activity" ? (
        <section aria-label="Wallet activity" className="mt-5 rounded-2xl border border-line bg-surface p-5">
          <WalletActivity />
        </section>
      ) : null}

      {account && openPanel === "receive" ? (
        <section id="wallet-receive" aria-label="Receive" className="mt-8 scroll-mt-24 rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-[16px] font-semibold text-paper">Receive</h2>
          <p className="mt-1.5 text-[12px] leading-6 text-mute">
            Pick a token, then a network it is available on. Every EVM chain uses the same wallet address; Bitcoin uses the wallet&apos;s Bitcoin address.
          </p>
          <label className="mt-3 grid max-w-[480px] gap-1 text-[11px] text-mute">
            Token to receive
            <span className="flex items-center gap-2">
              <TokenIcon symbol={receiveToken} logoUrl={receiveTokenEntry?.logo} size={22} />
              <select
                value={receiveToken}
                onChange={(event) => { setReceiveToken(event.target.value); setReceiveCopied(false); }}
                className="focus-ring h-11 min-w-0 flex-1 rounded-lg border border-line bg-ink px-3 py-2 text-[12px] text-paper"
              >
                {receiveTokenOptions().map((token) => (
                  <option key={token.symbol} value={token.symbol}>{token.symbol} · {token.name}</option>
                ))}
              </select>
            </span>
          </label>
          <div className="mt-3">
            <NetworkPicker
              label={"Network to receive " + receiveToken + " on"}
              networks={receiveNetworks}
              value={receiveChainEffective}
              onChange={(chainId) => { setReceiveChain(chainId); setReceiveCopied(false); }}
            />
          </div>
          {receiveIsBitcoin && !receiveAddress ? (
            <p role="status" className="mt-3 text-[12px] leading-6 text-body">
              {bitcoinUnavailable
                ? "Bitcoin is unavailable right now: the sign-in project does not have Bitcoin extended-chain wallets enabled for this account. Your EVM assets are unaffected."
                : isEmbeddedWallet
                  ? "The wallet's Bitcoin address is still being created. Reload the page if it does not appear."
                  : "Bitcoin is part of the email, Google or passkey EVM Wallet. An external wallet app keeps custody on its own chain."}
            </p>
          ) : receiveAddress ? (
            <>
              <p className="num mt-3 break-all rounded-xl border border-line bg-ink p-4 text-[13px] text-paper">{receiveAddress}</p>
              <p className="mt-2 text-[11px] leading-5 text-mute">
                {receiveIsBitcoin
                  ? "Send only Bitcoin to this address."
                  : "Send only " + receiveToken + " on " + receiveLabel + " to this address. " +
                    "Assets sent on the wrong network may not be recoverable."}
              </p>
              <label className="mt-3 grid max-w-[480px] gap-1 text-[11px] text-mute">
                Request amount (optional, {receiveToken})
                <input
                  value={receiveAmount}
                  onChange={(event) => setReceiveAmount(event.target.value)}
                  placeholder="0.0"
                  inputMode="decimal"
                  autoComplete="off"
                  className="focus-ring h-11 rounded-lg border border-line bg-ink px-3 py-2 text-[12px] text-paper"
                />
                <span className="text-faint">
                  When set, the QR code becomes a payment request ({receiveIsBitcoin ? "BIP21" : "EIP-681"}) carrying this amount.
                </span>
              </label>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => void copyText(receiveAddress, setReceiveCopied)} className="btn-secondary">
                  {receiveCopied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                  {receiveCopied ? "Copied" : receiveIsBitcoin ? "Copy BTC address" : "Copy address"}
                </button>
                <button type="button" onClick={() => setReceiveQr((value) => !value)} aria-expanded={receiveQr} className="btn-secondary">
                  <QrCode size={13} aria-hidden="true" /> {receiveQr ? "Hide QR" : "Show QR"}
                </button>
                <a
                  className="btn-secondary"
                  href={explorerAddressUrl(receiveChainEffective, receiveAddress)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink size={13} aria-hidden="true" /> {receiveLabel} explorer
                </a>
              </div>
              {receiveQr ? (
                <div className="mt-4 border-t border-line pt-4">
                  <AddressQr
                    value={receiveIsBitcoin
                      ? bip21Uri(receiveAddress, receiveAmount.trim() || undefined)
                      : receiveTokenEntry && receiveTokenEntry.address !== "0x0000000000000000000000000000000000000000"
                        ? eip681Uri({ chainId: receiveChainEffective, address: receiveAddress, tokenAddress: receiveTokenEntry.address, rawAmount: (() => { try { return receiveAmount.trim() ? parseUnits(receiveAmount.trim(), receiveTokenEntry.decimals).toString() : undefined; } catch { return undefined; } })() })
                        : eip681Uri({ chainId: receiveChainEffective, address: receiveAddress, amount: receiveAmount.trim() || undefined })}
                    label={(receiveIsBitcoin ? "Scan to send Bitcoin" : "Scan to send on " + receiveLabel) +
                      (receiveAmount.trim() ? " · " + receiveAmount.trim() + " requested" : "")}
                  />
                </div>
              ) : null}
            </>
          ) : null}
          <div className="mt-5 border-t border-line pt-4 text-[12px] leading-6 text-mute">
            <p className="font-medium text-paper">Funding this wallet</p>
            {isEmbeddedWallet ? (
              <p className="mt-1">
                PLUCO does not sell crypto and this account wallet has no built-in buy feature. To fund it, buy on
                an exchange or in another wallet app you control, then withdraw/send to the address above on the
                exact network you selected — for example {receiveIsBitcoin ? "BTC on the Bitcoin network" : receiveToken + " on " + receiveLabel}.
                Start with a small test amount and check it arrives before sending more.
              </p>
            ) : (
              <p className="mt-1">
                PLUCO does not sell crypto. If your wallet app offers a Buy feature, you can buy inside that app
                and the funds land in the same external wallet; otherwise buy on an exchange and withdraw to the
                address above on the exact network you selected. Start with a small test amount.
              </p>
            )}
          </div>
        </section>
      ) : null}

      {account ? (
        <section aria-label="Import token" className="mt-8 rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-[16px] font-semibold text-paper">Import a token</h2>
          <p className="mt-1.5 text-[12px] leading-6 text-mute">
            Add any ERC-20 by contract address on its chain. The contract is validated onchain (code, name,
            symbol, decimals, balance) before it is added. Imported tokens are unverified and show no remote
            logo — anyone can deploy a token with a familiar symbol, so confirm the full address from a trusted
            source.
          </p>
          <div className="mt-3 grid max-w-[560px] grid-cols-1 items-end gap-2 sm:grid-cols-[160px_minmax(0,1fr)_auto]">
            <label className="grid min-w-0 gap-1 text-[11px] text-mute">
              Chain
              <select
                value={String(importChain)}
                onChange={(event) => setImportChain(Number(event.target.value))}
                className="focus-ring h-11 w-full min-w-0 rounded-lg border border-line bg-ink px-3 py-2 text-[12px] text-paper"
              >
                {EVM_CHAINS.map((chain) => (
                  <option key={chain.chainId} value={String(chain.chainId)}>{chain.name}</option>
                ))}
              </select>
            </label>
            <label className="grid min-w-0 flex-1 gap-1 text-[11px] text-mute">
              Token contract address
              <input
                value={importAddress}
                onChange={(event) => setImportAddress(event.target.value)}
                placeholder="0x…"
                spellCheck={false}
                autoComplete="off"
                className="focus-ring h-11 w-full min-w-0 rounded-lg border border-line bg-ink px-3 py-2 font-mono text-[12px] text-paper"
              />
            </label>
            <span className="flex min-w-0 items-end">
              <button
                type="button"
                disabled={importBusy || !importAddress.trim()}
                onClick={() => void importCustomToken()}
                className="btn-secondary inline-flex min-h-11 w-full items-center justify-center gap-1.5 text-[12px] disabled:opacity-50 sm:w-auto"
              >
                {importBusy ? <Loader2 size={13} className="animate-spin" aria-hidden="true" /> : null}
                Import token
              </button>
            </span>
          </div>
          {importFailure ? <p role="alert" className="mt-2 text-[12px] leading-5 text-gold">{importFailure}</p> : null}
          {importNotice ? <p role="status" className="mt-2 text-[12px] leading-5 text-body">{importNotice}</p> : null}
          {customTokens.length ? (
            <p className="mt-2 text-[11px] text-faint">
              {customTokens.length} imported token{customTokens.length === 1 ? "" : "s"} stored for this account in
              this browser; remove one from its balance row above.
            </p>
          ) : null}
        </section>
      ) : null}

      {account && openPanel === "send" ? (
        <section id="wallet-send" aria-label="Send" className="mt-8 scroll-mt-24 rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-[16px] font-semibold text-paper">Send</h2>
          <p className="mt-1.5 text-[12px] leading-6 text-mute">
            Send any asset in your EVM Wallet — an EVM token on a chain PLUCO supports or Bitcoin.
          </p>
          <WalletSend assets={sendAssets} onSent={() => void refreshAll()} />
        </section>
      ) : null}

      {account ? (
        <section aria-label="Approvals" className="mt-8 rounded-2xl border border-line bg-surface p-5">
          <ApprovalsManager />
        </section>
      ) : null}

      {account && isEmbeddedWallet ? (
        <section aria-label="EVM Wallet recovery" className="mt-8 rounded-2xl border border-line bg-surface p-5">
          <WalletRecovery />
        </section>
      ) : null}

      {account ? (
        <section aria-label="Legacy device wallet" className="mt-10 rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-[16px] font-semibold text-paper">Legacy device wallet</h2>
          <p className="mt-1.5 max-w-[560px] text-[12.5px] leading-6 text-mute">
            Older PLUCO wallets stored only in this browser are separate from the account above. Recovery and
            withdrawal live on their own page so the signed-in wallet stays uncluttered.
          </p>
          <Link href="/wallet/" className="btn-secondary mt-3 inline-flex min-h-11 items-center text-[12px]">
            Open legacy wallet recovery
          </Link>
        </section>
      ) : (
        <section aria-label="Legacy device wallet" className="mt-10">
          <h2 className="text-[16px] font-semibold text-paper">Legacy device wallet</h2>
          <p className="mt-1.5 max-w-[560px] text-[12.5px] leading-6 text-mute">
            Older PLUCO wallets stored only in this browser, protected by a passphrase.
            This is separate from the connected account above and does not sync across
            devices — keep its recovery phrase backed up.
          </p>
          <div className="mt-6 grid gap-8">
            <WalletPanel />
            <EmbeddedWalletSetup />
          </div>
        </section>
      )}
    </main>
  );
}
