"use client";

/**
 * Wallet panel: unlock the wallet stored on this device, see balances, receive, send and swap.
 */

import { useState } from "react";
import { formatEther, parseUnits } from "ethers";
import { ArrowLeftRight, BadgeCheck, Loader2, Plus, Search, Send } from "lucide-react";
import {
  hasWallet,
  loadWallet,
  walletFrom,
} from "@/lib/wallet/embedded-wallet";
import { unlockEmbedded } from "@/lib/wallet/embedded-provider";
import { readEthBalance, readToken, sendEth, sendToken, type TokenBalance } from "@/lib/wallet/assets";
import { quoteBest, swap, WETH_BASE, type Quote } from "@/lib/wallet/swap";
import { readEthUsd, tokenUsdValue } from "@/lib/wallet/portfolio";
import { TokenIcon } from "@/components/token-icon";
import { PortfolioChart } from "@/components/portfolio-chart";
import { loadHistory, recordValue, type ValuePoint } from "@/lib/wallet/history";

const TRADING_ENABLED = process.env.NEXT_PUBLIC_TRADING_ENABLED === "true";

export function WalletPanel() {
  const [passphrase, setPassphrase] = useState("");
  const [address, setAddress] = useState<string | null>(null);
  const [eth, setEth] = useState<string>("—");
  const [ethUsd, setEthUsd] = useState<number>(0);
  const [tokens, setTokens] = useState<(TokenBalance & { usd: number | null })[]>([]);
  const [tokenAddress, setTokenAddress] = useState("");
  const [sendTo, setSendTo] = useState("");
  const [sendAmount, setSendAmount] = useState("");
  const [swapTokenOut, setSwapTokenOut] = useState("");
  const [swapAmount, setSwapAmount] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [tab, setTab] = useState<"holdings" | "activity">("holdings");
  const [pane, setPane] = useState<"receive" | "send" | "swap">("receive");
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<ValuePoint[]>([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function unlocked() {
    const stored = loadWallet();
    if (!stored) throw new Error("No wallet on this device.");
    return walletFrom(stored, passphrase);
  }

  async function unlock() {
    setBusy(true);
    setError(null);
    try {
        const wallet = await unlocked();
        const owner = await wallet.getAddress();
        await unlockEmbedded(passphrase);
        setAddress(owner);
      const balance = formatEther(await readEthBalance(owner));
      setEth(balance);
      const rate = await readEthUsd();
      setEthUsd(rate);
      setHistory(recordValue(Number(balance) * rate));
      setStatus(null);
    } catch {
      setError("Wrong passphrase, or no wallet on this device.");
    } finally {
      setBusy(false);
    }
  }

  async function addToken() {
    if (!address || !/^0x[a-fA-F0-9]{40}$/.test(tokenAddress.trim())) {
      setError("Enter a token contract address.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const token = await readToken(tokenAddress.trim(), address);
      const value = await tokenUsdValue(token, ethUsd);
      setTokens((current) => [...current.filter((t) => t.address !== token.address), { ...token, usd: value }]);
      setTokenAddress("");
    } catch {
      setError("That address did not answer as an ERC-20 token.");
    } finally {
      setBusy(false);
    }
  }

  async function send() {
    setBusy(true);
    setError(null);
    try {
      const wallet = await unlocked();
      const tx = await sendEth(wallet, sendTo.trim(), sendAmount.trim());
      setStatus(`Sent. Transaction ${tx.hash}`);
      setSendAmount("");
      setEth(formatEther(await readEthBalance(address as string)));
    } catch {
      setError("The transfer did not go through.");
    } finally {
      setBusy(false);
    }
  }

  async function sendTokenBalance(token: TokenBalance & { usd: number | null }) {
    setBusy(true);
    setError(null);
    try {
      const wallet = await unlocked();
      const tx = await sendToken(wallet, token.address, sendTo.trim(), sendAmount.trim(), token.decimals);
      setStatus(`Sent ${token.symbol}. Transaction ${tx.hash}`);
      setSendAmount("");
    } catch {
      setError("The token transfer did not go through.");
    } finally {
      setBusy(false);
    }
  }

  async function getQuote() {
    if (!TRADING_ENABLED) {
      setError("Token trading is paused until connected-wallet approval, swap and receipt verification is complete.");
      return;
    }
    if (!swapTokenOut || !/^0x[a-fA-F0-9]{40}$/.test(swapTokenOut.trim())) {
      setError("Enter the token contract you want to buy.");
      return;
    }
    setBusy(true);
    setError(null);
    setQuote(null);
    try {
      const amountIn = parseUnits(swapAmount.trim(), 18);
      const best = await quoteBest(WETH_BASE, swapTokenOut.trim(), amountIn);
      if (!best) {
        setError("No pool for that pair on Base.");
        return;
      }
      setQuote(best);
    } catch {
      setError("Could not read a quote.");
    } finally {
      setBusy(false);
    }
  }

  async function doSwap() {
    if (!TRADING_ENABLED) {
      setError("Token trading is paused until connected-wallet approval, swap and receipt verification is complete.");
      return;
    }
    if (!quote) return;
    setBusy(true);
    setError(null);
    try {
      const wallet = await unlocked();
      const tx = await swap(wallet, quote);
      setStatus(`Swapped. Transaction ${tx.hash}`);
      setQuote(null);
      setSwapAmount("");
    } catch {
      setError("The swap did not go through.");
    } finally {
      setBusy(false);
    }
  }

  if (!hasWallet()) {
    return <p className="text-[13px] text-body">Create or restore a wallet above to see balances.</p>;
  }

  if (!address) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-6">
        <p className="eyebrow">Unlock</p>
        <h2 className="mt-3 text-[20px]">Enter your passphrase</h2>
        <div className="mt-4 flex max-w-[360px] gap-2">
          <input
            type="password"
            value={passphrase}
            onChange={(event) => setPassphrase(event.target.value)}
            placeholder="Passphrase"
            className="flex-1 rounded-lg border border-line bg-ink px-3 py-2 text-[13px] text-paper"
          />
          <button type="button" onClick={unlock} disabled={busy} className="btn inline-flex items-center gap-2 text-[12px]">
            {busy ? <Loader2 size={13} className="animate-spin" /> : null} Unlock
          </button>
        </div>
        {error ? <p className="mt-3 text-[12.5px] text-gold">{error}</p> : null}
      </div>
    );
  }

  const totalUsd = Number(eth) * ethUsd + tokens.reduce((sum, token) => sum + (token.usd ?? 0), 0);
  const glass =
    "grid h-11 w-11 place-items-center rounded-2xl border border-white/10 text-paper " +
    "backdrop-blur-xl bg-white/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]";
  const shownTokens = tokens.filter((token) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return token.name.toLowerCase().includes(q) || token.symbol.toLowerCase().includes(q);
  });

  return (
    <div className="grid gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] text-mute">All Wallets</p>
          <p className="num mt-1 text-[32px] font-semibold leading-none text-paper">
            ${totalUsd.toLocaleString(undefined, { maximumFractionDigits: 4 })}
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" aria-label="Receive" onClick={() => setPane("receive")} className={glass}>
            <Plus size={18} strokeWidth={1.6} />
          </button>
          <button type="button" aria-label="Swap" onClick={() => setPane("swap")} className={glass}>
            <ArrowLeftRight size={18} strokeWidth={1.6} />
          </button>
          <button type="button" aria-label="Send" onClick={() => setPane("send")} className={glass}>
            <Send size={18} strokeWidth={1.6} />
          </button>
        </div>
      </div>

      <PortfolioChart points={history.length ? history : loadHistory()} />

      <div className="flex items-center gap-4 border-b border-line text-[13px]">
        {(["holdings", "activity"] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setTab(option)}
            className={
              tab === option
                ? "-mb-px border-b-2 border-paper pb-2 capitalize text-paper"
                : "pb-2 capitalize text-mute"
            }
          >
            {option}
          </button>
        ))}
      </div>

      {tab === "holdings" ? (
        <div className="flex items-center gap-2">
          <div className="flex flex-1 items-center gap-2 rounded-2xl border border-line bg-white/[0.04] px-3 py-2">
            <Search size={15} className="text-mute" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search assets"
              className="w-full bg-transparent text-[13px] text-paper outline-none placeholder:text-mute"
            />
          </div>
          <span className="rounded-2xl border border-line px-3 py-2 text-[12px] text-paper">P&L %</span>
        </div>
      ) : null}

      {tab === "activity" ? (
        <section className="rounded-2xl border border-line bg-surface p-6">
          <p className="eyebrow">Activity</p>
          <p className="mt-2 text-[13px] leading-6 text-body">
            Transactions from this wallet appear here once sent: each one shows the hash so you can open it on the
            explorer.
          </p>
          {status ? <p className="mt-3 break-all font-mono text-[12px] text-paper">{status}</p> : null}
        </section>
      ) : pane === "receive" ? (
        <section className="rounded-2xl border border-line bg-surface p-6">
          <p className="eyebrow">Receive</p>
          <p className="mt-2 break-all font-mono text-[13px] text-paper">{address}</p>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(address).then(() => setCopied(true)).catch(() => setCopied(false));
            }}
            className="btn btn-secondary mt-3 text-[12px]"
          >
            {copied ? "Copied" : "Copy address"}
          </button>
        </section>
      ) : null}

      <section className={tab === "activity" ? "hidden" : "rounded-2xl border border-line bg-surface p-6"}>
        <p className="eyebrow">Balances</p>
        <p className="num mt-1 flex items-center gap-1.5 text-[12.5px] text-mute">
          <TokenIcon symbol="ETH" size={16} /> {eth} ETH · ETH $
          {ethUsd.toLocaleString(undefined, { maximumFractionDigits: 2 })}
        </p>
        {tokens.length ? (
          <ul className="mt-3 grid gap-1.5">
            {shownTokens.map((token) => (
              <li key={token.address} className="flex items-center justify-between text-[13px] text-paper">
                <span className="flex items-center gap-2">
                  <TokenIcon symbol={token.symbol} address={token.address} size={28} chain="base" />
                  <span className="flex items-center gap-1">
                    {token.name}
                    <BadgeCheck size={13} className="text-sky-400" />
                  </span>
                  <span className="text-mute">({token.symbol})</span>
                </span>
                <span className="num">
                  {token.formatted}
                  {token.usd === null ? "" : ` · $${token.usd.toLocaleString(undefined, { maximumFractionDigits: 2 })}`}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-4 flex max-w-[420px] gap-2">
          <input
            value={tokenAddress}
            onChange={(event) => setTokenAddress(event.target.value)}
            placeholder="Token contract address"
            className="flex-1 rounded-lg border border-line bg-ink px-3 py-2 text-[12px] text-paper"
          />
          <button type="button" onClick={addToken} disabled={busy} className="btn btn-secondary text-[12px]">Add token</button>
        </div>
      </section>

      {tab === "holdings" && pane === "send" ? (
        <section className="rounded-2xl border border-line bg-surface p-6">
          <p className="eyebrow">Send</p>
          <div className="mt-3 grid max-w-[420px] gap-2">
            <input
              value={sendTo}
              onChange={(event) => setSendTo(event.target.value)}
              placeholder="Recipient address"
              className="rounded-lg border border-line bg-ink px-3 py-2 text-[12px] text-paper"
            />
            <input
              value={sendAmount}
              onChange={(event) => setSendAmount(event.target.value)}
              placeholder="Amount"
              className="rounded-lg border border-line bg-ink px-3 py-2 text-[12px] text-paper"
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={send} disabled={busy} className="btn text-[12px]">Send ETH</button>
            {tokens.map((token) => (
              <button key={token.address} type="button" onClick={() => sendTokenBalance(token)} disabled={busy} className="btn btn-secondary text-[12px]">
                Send {token.symbol}
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {tab === "holdings" && pane === "swap" ? (
        <section className="rounded-2xl border border-line bg-surface p-6">
              <p className="eyebrow">Swap</p>
              {!TRADING_ENABLED ? (
                <p className="mt-2 text-[12.5px] leading-6 text-body">
                  Token trading is paused. Swaps are hidden until connected-wallet approval, swap and receipt verification is complete.
                </p>
              ) : (
              <>
              <p className="mt-1 text-[12.5px] text-body">ETH to any token on Base through Uniswap V3.</p>
              <div className="mt-3 grid max-w-[420px] gap-2">
                <input
                  value={swapAmount}
              onChange={(event) => setSwapAmount(event.target.value)}
              placeholder="ETH amount"
              className="rounded-lg border border-line bg-ink px-3 py-2 text-[12px] text-paper"
            />
            <input
              value={swapTokenOut}
              onChange={(event) => setSwapTokenOut(event.target.value)}
              placeholder="Token to buy (contract address)"
              className="rounded-lg border border-line bg-ink px-3 py-2 text-[12px] text-paper"
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button type="button" onClick={getQuote} disabled={busy} className="btn btn-secondary text-[12px]">Get quote</button>
            {quote ? (
              <span className="num text-[12px] text-body">
                {formatEther(quote.amountOut)} out at fee {quote.fee / 10000}%
              </span>
            ) : null}
                {quote ? (
                  <button type="button" onClick={doSwap} disabled={busy} className="btn text-[12px]">Swap</button>
                ) : null}
              </div>
              </>
              )}
            </section>
      ) : null}

      {status ? <p className="text-[12.5px] text-body">{status}</p> : null}
      {error ? <p className="text-[12.5px] text-gold">{error}</p> : null}
    </div>
  );
}
