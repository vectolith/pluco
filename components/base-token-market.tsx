"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BrowserProvider, Contract, formatUnits, parseUnits, ZeroAddress, type Eip1193Provider } from "ethers";
import { ArrowDownUp, AlertTriangle, Check, ChevronDown, ExternalLink, LoaderCircle, RefreshCw, Search, Wallet } from "lucide-react";
import { useWallet } from "@/components/wallet-provider";

const API = "https://li.quest/v1";
const BASE = 8453;
const TRADING_ENABLED = process.env.NEXT_PUBLIC_TRADING_ENABLED === "true";
const NATIVE = ZeroAddress;
const ERC20_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function balanceOf(address) view returns (uint256)",
  "function allowance(address,address) view returns (uint256)",
  "function approve(address,uint256) returns (bool)",
];

type Token = {
  address: string;
  chainId: number;
  symbol: string;
  name: string;
  decimals: number;
  priceUSD?: string;
  marketCapUSD?: number;
  volumeUSD24H?: number;
  verificationStatus?: "verified" | "unverified" | "flagged" | string;
};
type Quote = {
  id?: string;
  action: { fromToken: Token; toToken: Token; fromAmount: string };
  estimate: {
    toAmount: string;
    toAmountMin: string;
    approvalAddress?: string;
    feeCosts?: Array<{ name?: string; amount?: string; amountUSD?: string; token?: Token }>;
    gasCosts?: Array<{ amountUSD?: string; estimate?: string; token?: Token }>;
  };
  transactionRequest: { to: string; data: string; value?: string; gasLimit?: string; chainId?: number };
  toolDetails?: { name?: string; logoURI?: string };
};
type TokenResponse = { tokens?: Record<string, Token[]> };
type DexPair = {
  chainId: string;
  baseToken?: { address?: string };
  quoteToken?: { address?: string };
  priceUsd?: string;
  priceNative?: string;
  priceChange?: { h24?: number };
  liquidity?: { usd?: number };
  volume?: { h24?: number };
  marketCap?: number;
  fdv?: number;
  url?: string;
};
type MarketStats = {
  priceUsd?: string;
  change24h?: number;
  liquidityUsd?: number;
  volume24h?: number;
  marketCap?: number;
  fdv?: number;
  pairUrl?: string;
};

const nativeToken: Token = {
  address: NATIVE, chainId: BASE, symbol: "ETH", name: "Ether", decimals: 18,
  verificationStatus: "verified",
};

function validAddress(value: string) {
  return /^0x[a-fA-F0-9]{40}$/.test(value);
}
function displayAmount(value: string, decimals: number, precision = 6) {
  try {
    const n = Number(formatUnits(BigInt(value), decimals));
    return new Intl.NumberFormat("en-US", { maximumFractionDigits: precision }).format(n);
  } catch { return "—"; }
}
function money(value?: string | number) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0
    ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n < 1 ? 6 : 2 }).format(n)
    : "—";
}
function errorMessage(error: unknown) {
  const candidate = error as { shortMessage?: string; reason?: string; message?: string };
  return candidate?.shortMessage || candidate?.reason || candidate?.message || "The request failed. Please try again.";
}

export function BaseTokenMarket() {
  const { account, provider, onBase, connect, switchToBase, connecting } = useWallet();
  const [tokens, setTokens] = useState<Token[]>([nativeToken]);
  const [from, setFrom] = useState<Token>(nativeToken);
  const [to, setTo] = useState<Token | null>(null);
  const [amount, setAmount] = useState("0.1");
  const [query, setQuery] = useState("");
  const [showPicker, setShowPicker] = useState<"from" | "to" | null>(null);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteAt, setQuoteAt] = useState(0);
  const [loadingTokens, setLoadingTokens] = useState(true);
  const [loadingQuote, setLoadingQuote] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [failure, setFailure] = useState("");
  const [slippage, setSlippage] = useState("0.5");
  const [customAddress, setCustomAddress] = useState("");
  const [acknowledgeUnverified, setAcknowledgeUnverified] = useState(false);
  const [fromBalance, setFromBalance] = useState("—");
  const [toBalance, setToBalance] = useState("—");
  const [marketStats, setMarketStats] = useState<Record<string, MarketStats>>({});
  const [marketDataUpdatedAt, setMarketDataUpdatedAt] = useState("");
  const [marketDataStale, setMarketDataStale] = useState(false);
  const [clock, setClock] = useState(Date.now());
  const requestId = useRef(0);

  const browser = useMemo(() => provider ? new BrowserProvider(provider as unknown as Eip1193Provider) : null, [provider]);
  const unverified = Boolean(from.verificationStatus === "unverified" || to?.verificationStatus === "unverified");
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return tokens.slice(0, 80);
    return tokens.filter((token) =>
      token.symbol.toLowerCase().includes(term) ||
      token.name.toLowerCase().includes(term) ||
      token.address.toLowerCase() === term
    ).slice(0, 80);
  }, [tokens, query]);

  const loadTokens = useCallback(async () => {
    setLoadingTokens(true);
    setFailure("");
    try {
      const response = await fetch(API + "/tokens?chains=8453", { cache: "no-store" });
      if (!response.ok) throw new Error(response.status === 429 ? "Token service is rate-limited. Try again shortly." : "Could not load Base token discovery.");
      const data = await response.json() as TokenResponse;
      const discovered = (data.tokens?.["8453"] || data.tokens?.["BASE"] || [])
        .filter((token) => validAddress(token.address) && token.chainId === BASE && Number.isInteger(token.decimals) && token.decimals >= 0 && token.decimals <= 36)
        .filter((token) => token.verificationStatus !== "flagged");
      const unique = new Map<string, Token>();
      unique.set(NATIVE.toLowerCase(), nativeToken);
      for (const token of discovered) unique.set(token.address.toLowerCase(), token);
      const next = Array.from(unique.values()).sort((a, b) => a.symbol.localeCompare(b.symbol));
      setTokens(next);
      setFrom((current) => next.find((token) => token.address.toLowerCase() === current.address.toLowerCase()) || current);
      setTo((current) => current ? next.find((token) => token.address.toLowerCase() === current.address.toLowerCase()) || current : next.find((token) => token.symbol === "USDC") || null);
    } catch (error) {
      setFailure(errorMessage(error));
    } finally {
      setLoadingTokens(false);
    }
  }, []);

  useEffect(() => {
    void loadTokens();
    const refresh = window.setInterval(() => void loadTokens(), 60_000);
    return () => window.clearInterval(refresh);
  }, [loadTokens]);

  useEffect(() => {
    const timer = window.setInterval(() => setClock(Date.now()), 1_000);
    return () => window.clearInterval(timer);
  }, []);

  const loadMarketStats = useCallback(async () => {
    const candidates = new Map<string, Token>();
    for (const token of [...tokens.filter((item) => item.address !== NATIVE).sort((a, b) => Number(b.volumeUSD24H || 0) - Number(a.volumeUSD24H || 0)).slice(0, 28), from, ...(to ? [to] : [])]) {
      if (token.address !== NATIVE) candidates.set(token.address.toLowerCase(), token);
    }
    if (!candidates.size) return;
    try {
      const addresses = Array.from(candidates.values()).map((token) => token.address).join(",");
      const response = await fetch("https://api.dexscreener.com/tokens/v1/base/" + addresses, { cache: "no-store" });
      if (!response.ok) throw new Error("Market-data service is temporarily unavailable.");
      const pairs = await response.json() as DexPair[];
      const stats: Record<string, MarketStats> = {};
      for (const token of candidates.values()) {
        const address = token.address.toLowerCase();
        const matches = pairs.filter((pair) => pair.chainId === "base" &&
          (pair.baseToken?.address?.toLowerCase() === address || pair.quoteToken?.address?.toLowerCase() === address));
        matches.sort((a, b) => Number(b.liquidity?.usd || 0) - Number(a.liquidity?.usd || 0));
        const pair = matches[0];
        if (!pair) continue;
        const direct = pair.baseToken?.address?.toLowerCase() === address;
        const inversePrice = !direct && Number(pair.priceNative) > 0 && Number(pair.priceUsd) > 0
          ? String(Number(pair.priceUsd) / Number(pair.priceNative)) : undefined;
        stats[address] = {
          priceUsd: direct ? pair.priceUsd : inversePrice,
          change24h: direct ? pair.priceChange?.h24 : undefined,
          liquidityUsd: pair.liquidity?.usd,
          volume24h: pair.volume?.h24,
          marketCap: pair.marketCap,
          fdv: pair.fdv,
          pairUrl: typeof pair.url === "string" && pair.url.startsWith("https://dexscreener.com/") ? pair.url : undefined,
        };
      }
      setMarketStats(stats);
      setMarketDataUpdatedAt(new Date().toLocaleTimeString());
      setMarketDataStale(false);
    } catch {
      setMarketDataStale(true);
    }
  }, [from, to, tokens]);

  useEffect(() => {
    void loadMarketStats();
    const refresh = window.setInterval(() => void loadMarketStats(), 60_000);
    return () => window.clearInterval(refresh);
  }, [loadMarketStats]);

  const addCustomToken = useCallback(async () => {
    if (!browser || !validAddress(customAddress)) {
      setFailure("Enter a valid Base token contract address and connect a wallet to inspect it.");
      return;
    }
    try {
      const network = await browser.getNetwork();
      if (Number(network.chainId) !== BASE) throw new Error("Switch the connected wallet to Base before inspecting a custom token.");
      const contract = new Contract(customAddress, ERC20_ABI, browser);
      const [name, symbol, decimals] = await Promise.all([
        contract.name() as Promise<string>,
        contract.symbol() as Promise<string>,
        contract.decimals() as Promise<bigint>,
      ]);
      const precision = Number(decimals);
      if (!name || !symbol || !Number.isInteger(precision) || precision < 0 || precision > 36) throw new Error("This contract did not return valid ERC-20 metadata.");
      const token: Token = { address: customAddress, chainId: BASE, name, symbol, decimals: precision, verificationStatus: "unverified" };
      setTokens((current) => [token, ...current.filter((item) => item.address.toLowerCase() !== customAddress.toLowerCase())]);
      setQuery(symbol);
      setFailure("");
      setCustomAddress("");
    } catch (error) {
      setFailure(errorMessage(error));
    }
  }, [browser, customAddress]);

  const getQuote = useCallback(async () => {
    if (unverified && !acknowledgeUnverified) {
      setFailure("Acknowledge the unverified-token risk before requesting a quote.");
      return;
    }
    if (!to || !amount.trim() || Number(amount) <= 0) {
      setFailure("Choose both tokens and enter an amount greater than zero.");
      return;
    }
    if (!account) {
      setFailure("Connect a wallet before requesting an executable quote.");
      return;
    }
    let rawAmount: bigint;
    try { rawAmount = parseUnits(amount, from.decimals); }
    catch { setFailure("Enter a valid amount using the selected token's decimal precision."); return; }
    if (rawAmount <= 0n) { setFailure("Amount must be greater than zero."); return; }
    const current = ++requestId.current;
    setLoadingQuote(true);
    setFailure("");
    setNotice("");
    setQuote(null);
    try {
      const params = new URLSearchParams({
        fromChain: String(BASE),
        toChain: String(BASE),
        fromToken: from.address,
        toToken: to.address,
        fromAmount: rawAmount.toString(),
        fromAddress: account,
        slippage: String(Math.min(3, Math.max(0.1, Number(slippage) || 0.5)) / 100),
        order: "RECOMMENDED",
        integrator: "pluco",
      });
      const response = await fetch(API + "/quote?" + params.toString(), { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.message || data?.error || "No executable route is available for this pair and amount.");
      const result = data as Quote;
      if (!validAddress(result.transactionRequest?.to || "") || !/^0x[0-9a-fA-F]+$/.test(result.transactionRequest.data || "") ||
          (result.transactionRequest.chainId !== undefined && result.transactionRequest.chainId !== BASE) ||
          !result.estimate?.toAmount || !result.estimate?.toAmountMin ||
          result.action?.fromToken?.chainId !== BASE || result.action?.toToken?.chainId !== BASE ||
          result.action?.fromToken?.address?.toLowerCase() !== from.address.toLowerCase() ||
          result.action?.toToken?.address?.toLowerCase() !== to.address.toLowerCase() ||
          result.action?.fromAmount !== rawAmount.toString() ||
          BigInt(result.estimate.toAmount) <= 0n || BigInt(result.estimate.toAmountMin) <= 0n ||
          BigInt(result.estimate.toAmountMin) > BigInt(result.estimate.toAmount) ||
          result.action?.fromToken?.verificationStatus === "flagged" || result.action?.toToken?.verificationStatus === "flagged") {
        throw new Error("The routing provider returned an incomplete or non-Base quote. No transaction can be sent.");
      }
      if (current !== requestId.current) return;
      setQuote(result);
      setQuoteAt(Date.now());
    } catch (error) {
      if (current === requestId.current) setFailure(errorMessage(error));
    } finally {
      if (current === requestId.current) setLoadingQuote(false);
    }
  }, [account, acknowledgeUnverified, amount, from, slippage, to, unverified]);

  const executeSwap = useCallback(async () => {
    if (!TRADING_ENABLED) {
      setFailure("Token trading is paused until connected-wallet approval, swap and receipt verification is complete.");
      return;
    }
    if (!quote || !browser || !account || !provider) {
      setFailure("Connect a wallet and request a fresh quote first.");
      return;
    }
    if (Date.now() - quoteAt > 30_000) {
      setQuote(null);
      setFailure("This quote has expired. Request a fresh quote before signing.");
      return;
    }
    setBusy(true);
    setFailure("");
    setNotice("");
    try {
      if (await browser.getSigner().then((signer) => signer.getAddress()) !== account) throw new Error("The connected wallet account changed. Request a new quote.");
      const network = await browser.getNetwork();
      if (Number(network.chainId) !== BASE) throw new Error("Switch to Base before confirming this swap.");
      const signer = await browser.getSigner();
      if (from.address !== NATIVE) {
        const spender = quote.estimate.approvalAddress;
        if (!spender || !validAddress(spender)) throw new Error("The quote did not provide a valid approval spender. No approval was requested.");
        const token = new Contract(from.address, ERC20_ABI, signer);
        const required = BigInt(quote.action.fromAmount);
        const allowance = await token.allowance(account, spender) as bigint;
        if (allowance < required) {
          setNotice("Approval required. Confirm the exact token allowance in your wallet.");
          const approval = await token.approve(spender, required);
          setNotice("Token approval submitted. Waiting for Base confirmation…");
          const approved = await approval.wait();
          if (!approved || approved.status !== 1) throw new Error("Token approval did not confirm. The swap was not sent.");
          const latestAccount = await signer.getAddress();
          const latestNetwork = await browser.getNetwork();
          if (latestAccount !== account || Number(latestNetwork.chainId) !== BASE) throw new Error("Wallet account or network changed after approval. Request a new quote.");
          // Approval changes wallet state and can take longer than the quote lifetime.
          // Never execute the pre-approval transaction after waiting for approval.
          setQuote(null);
          setNotice("Token approval confirmed on Base. Request a fresh quote before the swap; no swap has been sent.");
          return;
        }
      }
      if (Date.now() - quoteAt > 30_000) throw new Error("The quote expired before signing. Request a fresh quote; no swap was sent.");
      const finalAccount = await signer.getAddress();
      const finalNetwork = await browser.getNetwork();
      if (finalAccount !== account || Number(finalNetwork.chainId) !== BASE) throw new Error("Wallet account or network changed before signing. Request a new quote.");
      if (!validAddress(quote.transactionRequest.to) || !/^0x[0-9a-fA-F]+$/.test(quote.transactionRequest.data) ||
          (quote.transactionRequest.chainId !== undefined && quote.transactionRequest.chainId !== BASE)) {
        throw new Error("The transaction request no longer passes Base transaction validation. Nothing was sent.");
      }
      setNotice("Confirm the quoted swap in your wallet. Review the destination and amount before signing.");
      const tx = await signer.sendTransaction({
        to: quote.transactionRequest.to,
        data: quote.transactionRequest.data,
        value: BigInt(quote.transactionRequest.value || "0"),
        ...(quote.transactionRequest.gasLimit ? { gasLimit: BigInt(quote.transactionRequest.gasLimit) } : {}),
      });
      setNotice("Swap submitted. Waiting for the Base transaction receipt…");
      const receipt = await tx.wait();
      if (!receipt || receipt.status !== 1) throw new Error("The swap transaction reverted or has no successful receipt.");
      setNotice("Swap confirmed on Base.");
      setQuote(null);
      setAmount("");
    } catch (error) {
      setFailure(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }, [account, browser, from, provider, quote, quoteAt]);

  function selectToken(token: Token) {
    if (showPicker === "from") setFrom(token);
    else setTo(token);
    setQuote(null);
    setAcknowledgeUnverified(false);
    setShowPicker(null);
    setQuery("");
  }

  const quoteFresh = Boolean(quote && clock - quoteAt <= 30_000);

  return (
    <div className="mx-auto grid max-w-[1120px] gap-8 lg:grid-cols-[1.05fr_.95fr]">
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-7">
        <div className="flex items-center justify-between">
          <div>
            <p className="eyebrow">Base token market</p>
            <h2 className="mt-2 text-[25px]">Swap tokens</h2>
          </div>
          <button type="button" onClick={() => void loadTokens()} disabled={loadingTokens} aria-label="Refresh token list" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-mute hover:text-paper disabled:opacity-50">
            <RefreshCw size={15} className={loadingTokens ? "animate-spin" : ""} />
          </button>
        </div>
        <p className="mt-2 text-[12px] leading-6 text-mute">Inspect supported Base assets and request live routing quotes. Token approvals and swaps remain disabled until the connected-wallet transaction lifecycle is verified.</p>
        {!TRADING_ENABLED && <div className="mt-4 rounded-lg border border-line bg-paper/[.04] p-3 text-[11px] leading-5 text-body" role="status">Trading is not enabled yet. You can inspect live quotes, but PLUCO will not request token approvals or submit swap transactions.</div>}

        <div className="mt-7 rounded-xl border border-line bg-ink p-4">
          <div className="flex items-center justify-between text-[11px] text-mute"><label htmlFor="swap-amount">You pay</label><span>Balance: {fromBalance} {from.symbol}</span></div>
          <div className="mt-3 flex items-center gap-3">
            <input id="swap-amount" inputMode="decimal" value={amount} onChange={(event) => { setAmount(event.target.value); setQuote(null); }} placeholder="0.0" className="min-w-0 flex-1 bg-transparent text-[30px] font-medium tracking-tight text-paper outline-none placeholder:text-faint" />
            <button type="button" onClick={() => { setShowPicker("from"); setQuery(""); }} className="inline-flex shrink-0 items-center gap-2 rounded-full border border-line bg-surface-2 px-3 py-2 text-[13px] font-medium hover:border-line-strong">
              {from.symbol}<ChevronDown size={14} />
            </button>
          </div>
          <p className="mt-2 break-all text-[10px] text-faint">{from.address === NATIVE ? "Native Base asset · ETH" : from.address}</p>
        </div>

        <div className="relative z-10 -my-3 flex justify-center">
          <button type="button" aria-label="Reverse swap tokens" onClick={() => { if (to) { setFrom(to); setTo(from); setQuote(null); } }} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-body transition hover:border-line-strong hover:text-paper">
            <ArrowDownUp size={15} />
          </button>
        </div>

        <div className="rounded-xl border border-line bg-ink p-4">
          <div className="flex items-center justify-between text-[11px] text-mute"><span>You receive</span><span>Balance: {toBalance} {to?.symbol || ""}</span></div>
          <div className="mt-3 flex items-center gap-3">
            <div className="min-w-0 flex-1 text-[30px] font-medium tracking-tight text-paper num">{quote ? displayAmount(quote.estimate.toAmount, to?.decimals || 18) : "—"}</div>
            <button type="button" onClick={() => { setShowPicker("to"); setQuery(""); }} className="inline-flex shrink-0 items-center gap-2 rounded-full border border-line bg-surface-2 px-3 py-2 text-[13px] font-medium hover:border-line-strong">
              {to?.symbol || "Choose"}<ChevronDown size={14} />
            </button>
          </div>
          <p className="mt-2 break-all text-[10px] text-faint">{to?.address || "Choose a Base token"}</p>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <label htmlFor="swap-slippage" className="text-[12px] text-mute">Slippage tolerance</label>
          <select id="swap-slippage" value={slippage} onChange={(event) => { setSlippage(event.target.value); setQuote(null); }} className="rounded-lg border border-line bg-ink px-3 py-2 text-[12px] text-paper outline-none">
            <option value="0.3">0.3%</option><option value="0.5">0.5%</option><option value="1">1.0%</option><option value="2">2.0%</option><option value="3">3.0%</option>
          </select>
        </div>

        {unverified && <div className="mt-4 rounded-lg border border-amber-400/30 bg-amber-400/[.06] p-3 text-[11px] leading-5 text-amber-100"><div className="flex gap-2"><AlertTriangle size={15} className="mt-0.5 shrink-0" />One selected token is unverified. Confirm its full contract address and understand the risk before trading.</div><label className="mt-3 flex items-start gap-2 text-amber-50"><input type="checkbox" checked={acknowledgeUnverified} onChange={(event) => { setAcknowledgeUnverified(event.target.checked); setQuote(null); }} className="mt-0.5 accent-white" /><span>I understand this token is unverified and may be unsafe or illiquid.</span></label></div>}
        {failure && <p role="alert" className="mt-4 rounded-lg border border-red-400/25 bg-red-400/[.06] p-3 text-[12px] leading-5 text-red-200">{failure}</p>}
        {notice && <p role="status" className="mt-4 rounded-lg border border-line bg-paper/[.04] p-3 text-[12px] leading-5 text-body">{notice}</p>}

        {!account ? (
          <button type="button" disabled={connecting} onClick={() => void connect()} className="btn mt-5 w-full disabled:opacity-50"><Wallet size={15} />{connecting ? "Connecting…" : "Connect wallet"}</button>
        ) : !onBase ? (
          <button type="button" onClick={() => void switchToBase().catch((error) => setFailure(errorMessage(error)))} className="btn mt-5 w-full">Switch to Base</button>
        ) : quote && quoteFresh ? (
          TRADING_ENABLED
            ? <button type="button" disabled={busy} onClick={() => void executeSwap()} className="btn mt-5 w-full disabled:opacity-50">{busy ? <LoaderCircle size={15} className="animate-spin" /> : <Check size={15} />} {busy ? "Processing…" : "Confirm swap in wallet"}</button>
            : <button type="button" disabled className="btn mt-5 w-full cursor-not-allowed opacity-50">Trading not enabled</button>
        ) : (
          <button type="button" disabled={loadingQuote || loadingTokens || !to || busy} onClick={() => void getQuote()} className="btn mt-5 w-full disabled:opacity-50">{loadingQuote ? <LoaderCircle size={15} className="animate-spin" /> : null}{loadingQuote ? "Finding a route…" : "Get swap quote"}</button>
        )}
        {quote && <button type="button" onClick={() => void getQuote()} disabled={loadingQuote || busy} className="mt-3 w-full text-center text-[11px] text-mute underline underline-offset-4 hover:text-paper">Refresh quote</button>}
        <p className="mt-4 text-center text-[10px] leading-5 text-faint">Base gas is paid in ETH. Quotes expire after 30 seconds. Review the exact transaction in your wallet before signing.</p>
      </section>

      <aside className="space-y-5">
        <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between"><h3 className="text-[15px] font-semibold">Quote details</h3>{quote && <span className="text-[10px] text-mute">{Math.max(0, Math.ceil((30_000 - (clock - quoteAt)) / 1000))}s left</span>}</div>
          {!quote ? <p className="mt-4 text-[12px] leading-6 text-mute">Your estimated output, minimum received amount, and route fees will appear here after a live quote is returned.</p> : (
            <div className="mt-4 space-y-3 text-[12px]">
              <div className="flex justify-between gap-4"><span className="text-mute">Expected output</span><span className="num text-paper">{displayAmount(quote.estimate.toAmount, to?.decimals || 18)} {to?.symbol}</span></div>
              <div className="flex justify-between gap-4"><span className="text-mute">Minimum received</span><span className="num text-paper">{displayAmount(quote.estimate.toAmountMin, to?.decimals || 18)} {to?.symbol}</span></div>
              <div className="flex justify-between gap-4"><span className="text-mute">Slippage</span><span>{slippage}%</span></div>
              <div className="h-px bg-line" />
              <div className="flex justify-between gap-4"><span className="text-mute">Routing</span><span>{quote.toolDetails?.name || "LI.FI route"}</span></div>
              {(quote.estimate.feeCosts || []).map((fee, index) => <div key={index} className="flex justify-between gap-4"><span className="text-mute">{fee.name || "Route fee"}</span><span>{fee.amountUSD ? money(fee.amountUSD) : fee.amount && fee.token ? displayAmount(fee.amount, fee.token.decimals) + " " + fee.token.symbol : "Included in quote"}</span></div>)}
              {(quote.estimate.gasCosts || []).map((gas, index) => <div key={"gas-" + index} className="flex justify-between gap-4"><span className="text-mute">Estimated gas</span><span>{gas.amountUSD ? money(gas.amountUSD) : gas.estimate && gas.token ? displayAmount(gas.estimate, gas.token.decimals) + " " + gas.token.symbol : "Wallet estimate"}</span></div>)}
              <p className="pt-2 text-[10px] leading-5 text-faint">Market prices are indicative. This router quote is the execution estimate. Venue and network fees may apply.</p>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between"><h3 className="text-[15px] font-semibold">Base assets</h3><span className="text-[10px] text-mute">{tokens.length} discovered</span></div>
          <p className="mt-2 text-[11px] leading-5 text-mute">Curated assets from the routing provider. The list is not a complete registry of Base tokens; use contract lookup for other assets.</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {tokens.filter((token) => token.priceUSD || marketStats[token.address.toLowerCase()]).sort((a, b) => Number(marketStats[b.address.toLowerCase()]?.liquidityUsd || 0) - Number(marketStats[a.address.toLowerCase()]?.liquidityUsd || 0)).slice(0, 6).map((token) => {
              const stats = marketStats[token.address.toLowerCase()];
              const price = stats?.priceUsd || token.priceUSD;
              const marketCap = stats?.marketCap || token.marketCapUSD;
              const volume = stats?.volume24h || token.volumeUSD24H;
              return <div key={token.address} className="rounded-lg border border-line bg-ink p-3">
                <p className="text-[12px] font-medium text-paper">{token.symbol}</p>
                <p className="mt-1 text-[11px] text-mute">{money(price)}</p>
                <p className="mt-1 text-[9px] text-faint">24h {typeof stats?.change24h === "number" ? (stats.change24h > 0 ? "+" : "") + stats.change24h.toFixed(2) + "%" : "—"}</p>
                <p className="mt-1 text-[9px] text-faint">Liquidity {money(stats?.liquidityUsd)} · Vol {money(volume)}</p>
                <p className="mt-1 text-[9px] text-faint">MCap {money(marketCap)} · FDV {money(stats?.fdv)}</p>
                <p className="mt-1 text-[9px] text-faint">{token.verificationStatus || "status unavailable"}</p>
                {stats?.pairUrl && <a href={stats.pairUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex text-[9px] text-mute underline underline-offset-4">View pool</a>}
              </div>;
            })}
          </div>
          <p className="mt-3 text-[9px] leading-4 text-faint">Market data by DexScreener · {marketDataStale ? "last known data; refresh failed" : marketDataUpdatedAt ? "updated " + marketDataUpdatedAt : "waiting for first update"}. Reference prices use the deepest eligible Base pool; actual swap quotes may differ.</p>
          {loadingTokens && <p className="mt-3 text-[11px] text-mute">Loading curated token data…</p>}
          <button type="button" onClick={() => { setShowPicker("to"); setQuery(""); }} className="mt-4 inline-flex items-center gap-1.5 text-[11px] text-paper underline underline-offset-4">Browse tokens <Search size={12} /></button>
        </section>

        <section className="rounded-xl border border-line p-4">
          <p className="text-[11px] font-medium text-paper">Token address is identity.</p>
          <p className="mt-1 text-[10px] leading-5 text-mute">Names and symbols can be copied. Verify the full contract address independently. Unverified tokens can be malicious or illiquid; a price or logo is not proof of safety.</p>
          <a href="https://docs.li.fi/faqs/token-support" target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-[10px] text-mute underline underline-offset-4">Token coverage and risk notes <ExternalLink size={10} /></a>
        </section>
      </aside>

      {showPicker && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4" role="dialog" aria-modal="true" aria-label="Choose a Base token">
        <div className="w-full max-w-[460px] rounded-2xl border border-line bg-surface p-5 shadow-2xl">
          <div className="flex items-center justify-between"><h3 className="text-[17px] font-semibold">Choose {showPicker === "from" ? "pay" : "receive"} token</h3><button type="button" onClick={() => setShowPicker(null)} className="text-[12px] text-mute">Close</button></div>
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-line bg-ink px-3"><Search size={14} className="text-faint" /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, symbol or address" className="h-11 min-w-0 flex-1 bg-transparent text-[12px] outline-none" /></div>
          <div className="mt-3 max-h-[300px] overflow-y-auto divide-y divide-line">
            {filtered.map((token) => <button type="button" key={token.address} onClick={() => selectToken(token)} className="flex w-full items-center justify-between gap-3 py-3 text-left hover:bg-paper/[.04]"><span className="min-w-0"><span className="block text-[13px] font-medium text-paper">{token.symbol} <span className="font-normal text-mute">{token.name}</span></span><span className="mt-1 block truncate text-[9px] text-faint">{token.address}</span></span><span className="shrink-0 text-[9px] text-mute">{token.verificationStatus || "unknown"}</span></button>)}
            {!filtered.length && <p className="py-5 text-center text-[11px] text-mute">No curated token matched. Add a contract address below.</p>}
          </div>
          <div className="mt-4 border-t border-line pt-4"><label htmlFor="custom-token-address" className="text-[11px] text-mute">Custom Base token address</label><div className="mt-2 flex gap-2"><input id="custom-token-address" value={customAddress} onChange={(event) => setCustomAddress(event.target.value)} placeholder="0x…" className="h-10 min-w-0 flex-1 rounded-lg border border-line bg-ink px-3 text-[11px] outline-none" /><button type="button" onClick={() => void addCustomToken()} className="rounded-lg border border-line px-3 text-[11px] hover:bg-paper/[.06]">Inspect</button></div><p className="mt-2 text-[9px] leading-4 text-faint">Custom tokens are marked unverified. Inspection reads metadata from Base; it does not certify safety or liquidity.</p></div>
        </div>
      </div>}
    </div>
  );
}
