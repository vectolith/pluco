"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Wallet, ChevronDown, LogOut, ExternalLink, AlertTriangle } from "lucide-react";
import { useWallet, shortAddress } from "./wallet-provider";
import { WalletButtons } from "./wallet-buttons";
import { WalletAvatar } from "./wallet-avatar";
import { loadWallet } from "@/lib/wallet/embedded-wallet";
import { cn } from "@/lib/cn";

export function WalletButton({ className = "" }: { className?: string }) {
  const {
    account,
    connecting,
    onBase,
    switchToBase,
    disconnect,
    activeName,
    error,
  } = useWallet();
  const [open, setOpen] = useState(false);
  const [embedded, setEmbedded] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setEmbedded(loadWallet()?.address ?? null);
  }, [open]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  if (!account) {
    const cls = cn(
      "focus-ring inline-flex h-11 items-center gap-2 rounded-full border border-line-strong px-5 text-[13px] font-medium text-paper transition hover:border-paper/40 hover:bg-paper/[.06]",
      className,
    );

    if (connecting) {
      return (
        <button type="button" disabled className={cls + " opacity-60"}>
          <Wallet size={14} strokeWidth={1.75} />
          Connecting…
        </button>
      );
    }

    if (embedded) {
      return (
        <div className="relative" ref={ref}>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-label="Account menu"
            className="focus-ring inline-flex h-11 items-center rounded-full transition hover:opacity-90"
          >
            <WalletAvatar address={embedded} size={36} />
          </button>

          {open && (
            <div className="glass absolute right-0 top-[48px] z-50 w-[248px] rounded-2xl p-2">
              <p className="px-3 pb-2 pt-1 font-mono text-[11px] text-mute">
                {shortAddress(embedded)}
              </p>
              <Link
                href="/app/wallet"
                onClick={() => setOpen(false)}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-[12px] text-body hover:bg-paper/[.06]"
              >
                <Wallet size={13} /> Wallet
              </Link>
              <a
                href={"https://basescan.org/address/" + embedded}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-[12px] text-body hover:bg-paper/[.06]"
              >
                <ExternalLink size={13} /> View on BaseScan
              </a>
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="relative" ref={ref}>
        <button type="button" onClick={() => setOpen(!open)} className={cls}>
          <Wallet size={14} strokeWidth={1.75} />
          Connect
          <ChevronDown size={13} strokeWidth={1.75} />
        </button>

        {open && (
          <div className="glass absolute right-0 top-[52px] z-50 w-[300px] rounded-2xl p-2">
            <p className="px-2 pb-2 pt-1 text-[10px] uppercase tracking-[.2em] text-faint">
              Connect a wallet
            </p>
            <WalletButtons />
            <Link
              href="/wallet"
              onClick={() => setOpen(false)}
              className="mt-2 flex w-full items-center gap-2 border-t border-line px-3 py-2.5 text-[12px] text-body hover:bg-paper/[.06]"
            >
              <Wallet size={13} /> Get a wallet
            </Link>
            <Link
              href="/connect"
              onClick={() => setOpen(false)}
              className="flex w-full items-center gap-2 px-3 py-2.5 text-[12px] text-body hover:bg-paper/[.06]"
            >
              <Wallet size={13} /> About wallet connection
            </Link>
            {error && <p className="px-3 pb-2 pt-1 text-[11px] leading-5 text-gold">{error}</p>}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={cn(
          "focus-ring inline-flex h-11 items-center gap-2 rounded-full border border-line-strong px-4 text-[13px] font-medium text-paper transition hover:border-paper/40 hover:bg-paper/[.06]",
          className,
        )}
      >
        {!onBase && <AlertTriangle size={13} className="text-gold" strokeWidth={2} />}
        <span className="num">{shortAddress(account)}</span>
        <ChevronDown size={13} strokeWidth={1.75} />
      </button>

      {open && (
        <div className="glass absolute right-0 top-[52px] z-50 w-[248px] rounded-2xl p-2">
          <p className="px-3 pb-2 pt-1 text-[10px] uppercase tracking-[.2em] text-faint">
            {activeName || "Wallet"} ·{" "}
            {onBase ? "Base" : "Wrong network"}
          </p>
          {error && <p role="alert" className="px-3 pb-2 text-[11px] leading-5 text-gold">{error}</p>}
          {!onBase && (
            <button
              type="button"
              onClick={() => void switchToBase().catch(() => undefined)}
              className="mb-1 flex w-full items-center gap-2 px-3 py-2.5 text-left text-[12px] text-gold hover:bg-paper/[.06]"
            >
              <AlertTriangle size={13} /> Switch to Base
            </button>
          )}
          <Link
            href="/connect"
            onClick={() => setOpen(false)}
            className="flex w-full items-center gap-2 px-3 py-2.5 text-[12px] text-body hover:bg-paper/[.06]"
          >
            <Wallet size={13} /> Account
          </Link>
          <a
            href={"https://basescan.org/address/" + account}
            target="_blank"
            rel="noreferrer"
            className="flex w-full items-center gap-2 px-3 py-2.5 text-[12px] text-body hover:bg-paper/[.06]"
          >
            <ExternalLink size={13} /> View on BaseScan
          </a>
          <button
            type="button"
            onClick={() => {
              disconnect();
              setOpen(false);
            }}
            className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-[12px] text-body hover:bg-paper/[.06]"
          >
            <LogOut size={13} /> Disconnect
          </button>
        </div>
      )}
    </div>
  );
}
