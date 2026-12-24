"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { Logo } from "./logo";
import { WalletButton } from "./wallet-button";
import { AccountBar } from "./account-bar";

const left = [
  ["Explore", "/explore"],
  ["Collections", "/collections"],
  ["Rankings", "/rankings"],
  ["Activity", "/activity"],
  ["Portfolio", "/profile/view"],
];

const right = [
  ["Studio", "/studio"],
  ["Mint", "/mint"],
  ["Sell", "/sell"],
  ["How it works", "/protocol"],
  ["Docs", "/docs"],
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();

  function search(event: React.FormEvent) {
    event.preventDefault();
    const value = query.trim();
    setOpen(false);
    router.push(value ? "/explore/?q=" + encodeURIComponent(value) : "/explore/");
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-ink/95 backdrop-blur-xl">
      <div className="wrap flex h-[58px] items-center gap-3 lg:gap-5">
        <div className="flex shrink-0 items-center">
          <Logo small />
        </div>
        <nav className="hidden flex-1 items-center justify-center gap-1 xl:flex" aria-label="Primary">
            {left.map(([n, h]) => (
              <Link
                key={h}
                href={h}
                className="focus-ring rounded-full px-3 py-2 text-[13px] font-medium text-body transition hover:bg-paper/[.06] hover:text-paper"
              >
                {n}
              </Link>
            ))}
        </nav>

        <form onSubmit={search} className="relative hidden min-w-0 max-w-[360px] flex-1 md:block xl:hidden" role="search">
          <Search size={15} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-faint" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search items, collections, and accounts"
            aria-label="Search PLUCO"
            className="h-9 w-full rounded-full border border-line bg-surface pl-10 pr-4 text-[12px] text-paper outline-none transition placeholder:text-faint focus:border-accent/60 focus:bg-surface-2"
          />
        </form>

        <div className="ml-auto flex shrink-0 items-center gap-2 lg:gap-3">
          <nav className="hidden items-center gap-1 xl:flex" aria-label="Secondary">
            {right.map(([n, h]) => (
              <Link
                key={h}
                href={h}
                className="focus-ring rounded-full px-3 py-2 text-[13px] font-medium text-body transition hover:bg-paper/[.06] hover:text-paper"
              >
                {n}
              </Link>
            ))}
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            <AccountBar />
            <WalletButton />
          </div>
          <button
            type="button"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            aria-controls="pluco-mobile-navigation"
            onClick={() => setOpen(!open)}
            className="focus-ring rounded-full border border-line p-2 md:hidden"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <div id="pluco-mobile-navigation" className="border-t border-line bg-surface px-5 py-4 md:hidden">
          <form onSubmit={search} className="relative mb-4" role="search">
            <Search size={15} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-faint" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search PLUCO"
              aria-label="Search PLUCO"
              className="h-11 w-full rounded-full border border-line bg-ink pl-11 pr-4 text-[13px] text-paper outline-none placeholder:text-faint"
            />
          </form>
          <nav className="grid gap-1" aria-label="Mobile">
            {[...left, ...right].map(([n, h]) => (
              <Link
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-[15px] text-body hover:bg-paper/[.06]"
                key={h}
                href={h}
              >
                {n}
              </Link>
            ))}
          </nav>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <AccountBar />
            <WalletButton />
          </div>
        </div>
      )}
    </header>
  );
}
