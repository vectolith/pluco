"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  CircleUser,
  Gift,
  Search,
  Settings,
  Star,
  Wallet,
  X,
} from "lucide-react";
import { Logo } from "./logo";
import { WalletButton } from "./wallet-button";
import { WalletAvatar } from "./wallet-avatar";
import { loadWallet } from "@/lib/wallet/embedded-wallet";
import { useWallet } from "./wallet-provider";

const primary = [
  ["Explore", "/explore"],
  ["Trade", "/trade"],
  ["Collections", "/collections"],
  ["Activity", "/activity"],
];

const accountLinks = [
  { label: "Profile", href: "/profile/view", icon: CircleUser },
  { label: "Wallets", href: "/app/wallet", icon: Wallet },
  { label: "Watchlist", href: "/explore", icon: Star },
  { label: "Activity", href: "/activity", icon: Activity },
  { label: "Rewards", href: "/community", icon: Gift },
  { label: "Settings", href: "/connect", icon: Settings },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [embedded, setEmbedded] = useState<string | null>(null);
  const { account } = useWallet();
  const router = useRouter();

  useEffect(() => {
    const read = () => setEmbedded(loadWallet()?.address ?? null);
    read();
    window.addEventListener("storage", read);
    window.addEventListener("focus", read);
    return () => {
      window.removeEventListener("storage", read);
      window.removeEventListener("focus", read);
    };
  }, [open]);

  const address = account ?? embedded;

  function search(event: React.FormEvent) {
    event.preventDefault();
    const value = query.trim();
    setOpen(false);
    router.push(value ? "/explore/?q=" + encodeURIComponent(value) : "/explore/");
  }

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-ink/95 backdrop-blur-xl">
        <div className="wrap relative flex h-[58px] items-center justify-between gap-3">
          <div className="flex min-w-0 items-center">
            <Logo small />
          </div>

          <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center justify-center gap-1 md:flex" aria-label="Primary">
            {primary.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className="focus-ring rounded-full px-3 py-2 text-[13px] font-medium text-body transition hover:bg-paper/[.06] hover:text-paper"
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex min-w-0 items-center justify-end gap-2">
            <form onSubmit={search} className="relative hidden min-w-0 max-w-[300px] flex-1 lg:block" role="search">
              <Search size={14} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
              <input
                data-bare
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search PLUCO"
                aria-label="Search PLUCO"
                className="h-9 w-full rounded-full border border-line pl-9 pr-4 text-[12px] text-paper outline-none placeholder:text-faint"
              />
            </form>
            <Link
              href="/app"
              className="glass focus-ring hidden h-9 items-center rounded-full px-3.5 text-[12px] font-semibold text-paper sm:inline-flex"
            >
              Join
            </Link>
            {address ? (
              <button
                type="button"
                aria-label="Account menu"
                aria-expanded={open}
                onClick={() => setOpen((value) => !value)}
                className="focus-ring inline-flex h-10 items-center rounded-full transition hover:opacity-90"
              >
                <WalletAvatar address={address} size={36} />
              </button>
            ) : (
              <WalletButton className="h-9 px-3 text-[12px]" />
            )}
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-[60]">
          <button
            type="button"
            aria-label="Close account drawer"
            onClick={() => setOpen(false)}
            className="absolute inset-0 cursor-default bg-black/65 backdrop-blur-[2px]"
          />
          <aside
            aria-label="Account"
            className="fixed bottom-0 right-0 top-0 z-[61] flex w-[min(100%,320px)] flex-col border-l border-line bg-surface px-6 py-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <WalletAvatar address={address ?? ""} size={40} />
                <div>
                  <p className="text-[15px] font-semibold text-paper">pluco</p>
                  <p className="mt-0.5 font-mono text-[11px] text-mute">
                    {address ? address.slice(0, 6) + "…" + address.slice(-4) : "No wallet yet"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close account drawer"
                onClick={() => setOpen(false)}
                className="focus-ring inline-flex h-8 w-8 items-center justify-center rounded-full text-mute transition hover:text-paper"
              >
                <X size={17} />
              </button>
            </div>

            <nav className="mt-8 grid gap-1" aria-label="Account">
              {accountLinks.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-2 py-3 text-[15px] text-paper transition hover:bg-paper/[.05]"
                >
                  <item.icon size={20} strokeWidth={1.6} />
                  {item.label}
                </Link>
              ))}
            </nav>
          </aside>
        </div>
      )}
    </>
  );
}
