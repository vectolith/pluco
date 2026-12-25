"use client";

/**
 * Wallet panel: unlock the wallet stored on this device, see balances, send and swap.
 * Used on /wallet once a wallet exists; tokens are added by contract address.
 */

import { useState } from "react";
import { formatEther, parseUnits } from "ethers";
import { Loader2 } from "lucide-react";
import {
  hasWallet,
  loadWallet,
  walletFrom,
} from "@/lib/wallet/embedded-wallet";
import { readEthBalance, readToken, sendEth, sendToken, type TokenBalance } from "@/lib/wallet/assets";
import { quoteBest, swap, WETH_BASE, type Quote } from "@/lib/wallet/swap";
import { readEthUsd, tokenUsdValue } from "@/lib/wallet/portfolio";

function usd(value: number): string {
  return "$" + value.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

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
      setAddress(owner);
      setEth(formatEther(await readEthBalance(owner)));
      setEthUsd(await readEthUsd());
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

  return (
    <div className="grid gap-4">
      <section className="rounded-2xl border border-line bg-surface p-6">
        <p className="eyebrow">Balances</p>
        <p className="mt-2 break-all font-mono text-[13px] text-paper">{address}</p>
        <p className="num mt-4 text-[26px] font-semibold text-paper">{usd(totalUsd)}</p>
        <p className="num mt-1 text-[12.5px] text-mute">{eth} ETH · ETH {usd(ethUsd)}</p>
        {tokens.length ? (
          <ul className="mt-3 grid gap-1.5">
            {tokens.map((token) => (
              <li key={token.address} className="flex items-center justify-between text-[13px] text-paper">
                <span>{token.name} <span className="text-mute">({token.symbol})</span></span>
                <span className="num">
                  {token.formatted}
                  {token.usd === null ? "" : ` · ${usd(token.usd)}`}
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

      <section className="rounded-2xl border border-line bg-surface p-6">
        <p className="eyebrow">Swap</p>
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
      </section>

      {status ? <p className="text-[12.5px] text-body">{status}</p> : null}
      {error ? <p className="text-[12.5px] text-gold">{error}</p> : null}
    </div>
  );
}
