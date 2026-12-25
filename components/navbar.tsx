"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { Logo } from "./logo";
import { WalletButton } from "./wallet-button";
import { AccountBar } from "./account-bar";

const primary = [
  ["Explore", "/explore"],
  ["Trade", "/trade"],
  ["Collections", "/collections"],
  ["Activity", "/activity"],
];

const groups = [
  {
    title: "Marketplace",
    links: [
      ["Explore artwork", "/explore"],
      ["Token market", "/trade"],
      ["Collections", "/collections"],
      ["Rankings", "/rankings"],
      ["Activity", "/activity"],
    ],
  },
  {
    title: "Create",
    links: [
      ["Mint artwork", "/mint"],
      ["Sell artwork", "/sell"],
      ["Creator claims", "/claims"],
      ["Launch a collection", "/launch"],
    ],
  },
  {
    title: "About & help",
    links: [
      ["Documentation", "/docs"],
      ["How it works", "/protocol"],
      ["Creators", "/creators"],
      ["Community", "/community"],
      ["Contact", "/contact"],
      ["About PLUCO", "/about"],
      ["Terms & privacy", "/legal"],
    ],
  },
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
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search PLUCO"
                aria-label="Search PLUCO"
                className="h-9 w-full rounded-full border border-line bg-surface pl-9 pr-4 text-[12px] text-paper outline-none transition placeholder:text-faint focus:border-line-strong focus:bg-surface-2"
              />
            </form>
            <Link
              href="/wallet"
              className="glass focus-ring hidden h-9 items-center rounded-full px-3.5 text-[12px] font-semibold text-paper sm:inline-flex"
            >
              Join
            </Link>
            <WalletButton className="h-9 px-3 text-[12px]" />
            <button
              type="button"
              aria-label={open ? "Close navigation drawer" : "Open navigation drawer"}
              aria-expanded={open}
              aria-controls="pluco-navigation-drawer"
              onClick={() => setOpen((value) => !value)}
              className="focus-ring inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-body transition hover:border-line-strong hover:text-paper"
            >
              {open ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-[60]">
          <button
            type="button"
            aria-label="Close navigation drawer"
            onClick={() => setOpen(false)}
            className="absolute inset-0 cursor-default bg-black/65 backdrop-blur-[2px]"
          />
          <aside
            id="pluco-navigation-drawer"
            aria-label="PLUCO navigation"
            className="fixed bottom-0 right-0 top-0 z-[61] flex w-[min(100%,380px)] flex-col border-l border-line bg-surface shadow-2xl"
          >
            <div className="flex shrink-0 items-center justify-between border-b border-line px-5 py-4">
              <div>
                <p className="text-[13px] font-semibold text-paper">Navigation</p>
                <p className="mt-1 text-[11px] text-faint">Find your way around PLUCO.</p>
              </div>
              <button
                type="button"
                aria-label="Close navigation drawer"
                onClick={() => setOpen(false)}
                className="focus-ring inline-flex h-8 w-8 items-center justify-center rounded-full text-mute transition hover:bg-paper/[.06] hover:text-paper"
              >
                <X size={17} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
              <form onSubmit={search} className="relative mb-5" role="search">
                <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search artwork and collections"
                  aria-label="Search PLUCO"
                  className="h-11 w-full rounded-xl border border-line bg-ink pl-10 pr-4 text-[13px] text-paper outline-none placeholder:text-faint focus:border-line-strong"
                />
              </form>

              <nav aria-label="Main navigation">
                <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[.18em] text-faint">Browse</p>
                <div className="grid grid-cols-4 gap-2">
                  {primary.map(([label, href]) => (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setOpen(false)}
                      className="rounded-lg bg-paper/[.045] px-2 py-3 text-center text-[12px] font-medium text-paper transition hover:bg-paper/[.09]"
                    >
                      {label}
                    </Link>
                  ))}
                </div>

                <div className="mt-5 border-t border-line">
                  {groups.map((group) => (
                    <section key={group.title} className="border-b border-line py-4">
                      <h3 className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-[.16em] text-faint">
                        {group.title}
                      </h3>
                      <div className="grid gap-0.5">
                        {group.links.map(([label, href]) => (
                          <Link
                            key={href}
                            href={href}
                            onClick={() => setOpen(false)}
                            className="rounded-lg px-3 py-2.5 text-[13px] text-mute transition hover:bg-paper/[.05] hover:text-paper"
                          >
                            {label}
                          </Link>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              </nav>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <AccountBar />
                <Link
                  href="/wallet"
                  onClick={() => setOpen(false)}
                  className="glass inline-flex h-10 items-center rounded-full px-4 text-[13px] font-semibold text-paper"
                >
                  Join
                </Link>
                <WalletButton className="h-10 px-4" />
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
