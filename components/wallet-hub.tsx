"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowDownToLine, Copy, ExternalLink, Loader2, RefreshCw, Wallet } from "lucide-react";
import { WalletButtons } from "@/components/wallet-buttons";
import { useWallet } from "@/components/wallet-provider";
import { formatEth, loadChainConfig } from "@/lib/chain-config";

export function WalletHub() {
  const { account, provider, onBase, connecting, options, error, activeName, connect, switchToBase, disconnect } = useWallet();
  const [balance, setBalance] = useState<string | null>(null);
  const [balanceError, setBalanceError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const refreshBalance = useCallback(async () => {
    if (!account || !provider) {
      setBalance(null);
      return;
    }
    setBalanceError(null);
    try {
      const raw = await provider.request({ method: "eth_getBalance", params: [account, "latest"] });
      if (typeof raw !== "string" || !/^0x[0-9a-f]+$/i.test(raw)) throw new Error("The wallet returned an invalid balance.");
      setBalance(formatEth(BigInt(raw)));
    } catch (cause) {
      setBalanceError(cause instanceof Error ? cause.message : "Could not read the wallet balance.");
    }
  }, [account, provider]);

  useEffect(() => { void refreshBalance(); }, [refreshBalance]);

  async function openFunding() {
    setBusy(true);
    setNotice(null);
    try {
      if (!account) {
        const config = await loadChainConfig();
        const { getHostedWallet } = await import("@/lib/reown");
        await getHostedWallet(config.reownProjectId).open();
        setNotice("Connect a wallet first. Once connected, open Fund wallet to view available payment providers.");
        return;
      }
      if (!activeName?.toLowerCase().includes("hosted wallet")) {
        setNotice("For in-app card or bank funding, connect this wallet through WalletConnect. You can also use your wallet app's Buy feature or transfer ETH directly to this address on Base.");
        return;
      }
      const config = await loadChainConfig();
      const { openHostedOnRamp } = await import("@/lib/reown");
      await openHostedOnRamp(config.reownProjectId);
      setNotice("Choose an available payment provider. Supported methods, fees and limits depend on your region and provider.");
    } catch (cause) {
      setNotice(cause instanceof Error ? cause.message : "Wallet funding is currently unavailable.");
    } finally {
      setBusy(false);
    }
  }

  async function copyAddress() {
    if (!account) return;
    try {
      await navigator.clipboard.writeText(account);
      setNotice("Wallet address copied.");
    } catch {
      setNotice("Copy is unavailable in this browser. Select the address to copy it manually.");
    }
  }

  return (
    <section id="fund-wallet" className="card rounded-2xl p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Wallet</p>
          <h2 className="mt-2 text-[24px]">Your wallet, your assets.</h2>
          <p className="mt-2 max-w-[560px] text-[13px] leading-6 text-mute">
            Connect a wallet you already own, then fund it with ETH on Base to purchase NFTs.
            PLUCO never asks for your recovery phrase or private key.
          </p>
        </div>
        {account ? (
          <span className="rounded-full border border-line px-3 py-1.5 text-[11px] text-body">
            {onBase ? "Connected · Base" : "Connected · Wrong network"}
          </span>
        ) : (
          <span className="rounded-full border border-line px-3 py-1.5 text-[11px] text-mute">Not connected</span>
        )}
      </div>

      {account ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_auto]">
          <div className="rounded-xl border border-line bg-ink p-4">
            <p className="text-[11px] text-faint">Connected address</p>
            <p className="num mt-2 break-all text-[14px] text-paper">{account}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => void copyAddress()} className="btn-secondary h-9">
                <Copy size={13} /> Copy address
              </button>
              <a className="btn-secondary h-9" href={"https://basescan.org/address/" + account} target="_blank" rel="noreferrer">
                <ExternalLink size={13} /> BaseScan
              </a>
            </div>
          </div>
          <div className="rounded-xl border border-line bg-ink p-4 sm:min-w-[190px]">
            <p className="text-[11px] text-faint">Available balance</p>
            <p className="num mt-2 text-[25px] text-paper">{balance === null ? "—" : Number(balance).toLocaleString("en-US", { maximumFractionDigits: 6 }) + " ETH"}</p>
            <button type="button" onClick={() => void refreshBalance()} className="mt-3 inline-flex items-center gap-2 text-[12px] text-body hover:text-paper">
              <RefreshCw size={12} /> Refresh
            </button>
            {balanceError && <p role="alert" className="mt-2 text-[11px] text-gold">{balanceError}</p>}
          </div>
        </div>
      ) : (
        <div className="mt-6 rounded-xl border border-line bg-ink p-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-full bg-surface-2"><Wallet size={18} /></div>
            <div>
              <p className="text-[14px] font-medium text-paper">Connect an existing wallet</p>
              <p className="mt-1 text-[12px] text-mute">Use a browser wallet or pair a mobile wallet with WalletConnect.</p>
            </div>
          </div>
          <div className="mt-4">
            <WalletButtons />
            {options.length === 0 && !connecting && <p className="mt-3 text-[11px] leading-5 text-faint">If your wallet is not installed in this browser, choose WalletConnect to pair it from your phone.</p>}
          </div>
          {error && <p role="alert" className="mt-3 text-[12px] text-gold">{error}</p>}
        </div>
      )}

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={() => void openFunding()} disabled={busy} className="btn h-12 w-full">
          {busy ? <Loader2 size={15} className="animate-spin" /> : <ArrowDownToLine size={15} />}
          Fund wallet / Buy ETH
        </button>
        {account && !onBase ? (
          <button type="button" onClick={() => void switchToBase().catch(() => undefined)} className="btn-secondary h-12 w-full">
            Switch to Base
          </button>
        ) : account ? (
          <button type="button" onClick={disconnect} className="btn-secondary h-12 w-full">Disconnect wallet</button>
        ) : (
          <button type="button" onClick={() => void connect("hosted")} disabled={connecting} className="btn-secondary h-12 w-full">
            {connecting ? <Loader2 size={15} className="animate-spin" /> : <Wallet size={15} />}
            WalletConnect / email wallet
          </button>
        )}
      </div>
      {notice && <p role="status" className="mt-3 text-[12px] leading-5 text-mute">{notice}</p>}
      <div className="mt-5 border-t border-line pt-4">
        <p className="text-[12px] leading-6 text-mute">
          <strong className="font-medium text-paper">Import an existing wallet:</strong> open your trusted wallet app, use its Import wallet flow, and then return here to connect it. PLUCO never asks for your recovery phrase or private key. To fund this wallet, use its own Buy feature or send ETH on Base to the address above.
        </p>
      </div>
    </section>
  );
}
