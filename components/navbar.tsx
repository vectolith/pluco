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
  ["Collections", "/collections"],
  ["Activity", "/activity"],
];

const groups = [
  {
    title: "Your space",
    links: [
      ["Portfolio", "/profile/view"],
      ["Studio", "/studio"],
    ],
  },
  {
    title: "Create and sell",
    links: [
      ["Mint artwork", "/mint"],
      ["Sell artwork", "/sell"],
      ["Creator claims", "/claims"],
      ["Launch a collection", "/launch"],
    ],
  },
  {
    title: "Discover",
    links: [
      ["Rankings", "/rankings"],
      ["Creators", "/creators"],
      ["Community", "/community"],
    ],
  },
  {
    title: "Help",
    links: [
      ["Documentation", "/docs"],
      ["How it works", "/protocol"],
      ["Contact", "/contact"],
    ],
  },
];

const companyLinks = [
  ["About PLUCO", "/about"],
  ["Terms and privacy", "/legal"],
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
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-ink/95 backdrop-blur-xl">
        <div className="wrap grid h-[58px] grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div className="flex min-w-0 items-center">
            <Logo small />
          </div>

          <nav className="hidden items-center justify-center gap-1 md:flex" aria-label="Primary">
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

          <div className="flex min-w-0 items-center justify-end gap-2">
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
            className="absolute bottom-0 right-0 top-0 flex w-full max-w-[390px] flex-col border-l border-line bg-surface shadow-2xl"
          >
            <div className="flex h-[58px] shrink-0 items-center justify-between border-b border-line px-5">
              <Logo small />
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
                <div className="grid grid-cols-3 gap-2">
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

                <div className="mt-5 divide-y divide-line border-y border-line">
                  {groups.map((group) => (
                    <details key={group.title} className="group">
                      <summary className="flex cursor-pointer list-none items-center justify-between py-3.5 text-[13px] font-medium text-paper outline-none marker:hidden">
                        {group.title}
                        <span className="text-[18px] font-light leading-none text-faint transition-transform group-open:rotate-45">+</span>
                      </summary>
                      <div className="grid gap-0.5 pb-3">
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
                    </details>
                  ))}
                </div>
              </nav>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <AccountBar />
                <WalletButton className="h-10 px-4" />
              </div>
            </div>

            <footer className="shrink-0 border-t border-line px-5 py-4">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                {companyLinks.map(([label, href]) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setOpen(false)}
                    className="text-[11px] text-faint transition hover:text-paper"
                  >
                    {label}
                  </Link>
                ))}
              </div>
              <p className="mt-3 text-[10px] text-faint">© 2026 VECTOLITH</p>
            </footer>
          </aside>
        </div>
      )}
    </>
  );
}
