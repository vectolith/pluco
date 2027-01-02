"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  Brush,
  Check,
  CircleUser,
  Compass,
  Copy,
  Heart,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  Trophy,
  Wallet,
  ChevronRight, X, ArrowRightLeft } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { useDialog } from "@/components/ui/use-dialog";
import { WalletButton } from "../account/wallet-button";
// Alerts (activity polling) and search results (catalog reads) are
// split out of the header bundle: search loads on first focus/query,
// alerts only mounts when there is something to alert on (connected
// account or a non-empty watchlist) behind a same-size placeholder,
// so browse-only visitors never download its chunk.
const AlertsButton = dynamic(() => import("./alerts-button").then((m) => m.AlertsButton), {
  ssr: false,
  loading: () => <span aria-hidden="true" className="inline-flex h-10 w-10 sm:h-11 sm:w-11" />,
});
const SearchResults = dynamic(() => import("./search-results").then((m) => m.SearchResults), { ssr: false });
import { AccountChip, WalletAvatar, usePreferredName } from "../account/wallet-avatar";
import { useWallet } from "../account/wallet-provider";
import { searchPatternRoutes } from "@/lib/search-core";
import { watchlistHasItems, WATCHLIST_EVENT } from "@/lib/watchlist";

const primary = [
  { label: "Explore", href: "/explore", icon: Compass },
  { label: "Collections", href: "/collections", icon: LayoutGrid },
  { label: "Rankings", href: "/rankings", icon: Trophy },
  { label: "Trade", href: "/trade", icon: ArrowRightLeft },
  { label: "Activity", href: "/activity", icon: Activity },
  { label: "Create", href: "/studio", icon: Plus },
] as const;

// Mobile menu sections: one entry per destination, grouped like the footer.
const menuSections = [
  {
    heading: "Explore",
    links: [
      { label: "Marketplace", href: "/marketplace" },
      { label: "Explore", href: "/explore" },
      { label: "Collections", href: "/collections" },
      { label: "Trade", href: "/trade" },
      { label: "Rankings", href: "/rankings" },
      { label: "Activity", href: "/activity" },
    ],
  },
  {
    heading: "Create",
    links: [
      { label: "Creator Studio", href: "/studio" },
      { label: "Launch", href: "/launch" },
      { label: "Mint", href: "/mint" },
      { label: "Sell", href: "/sell" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Creators", href: "/creators" },
      { label: "Protocol", href: "/protocol" },
      { label: "Brand", href: "/brand" },
    ],
  },
  {
    heading: "Support",
    links: [
      { label: "Docs", href: "/docs" },
      { label: "Verification", href: "/verification" },
      { label: "Contact", href: "/contact" },
      { label: "Legal", href: "/legal" },
    ],
  },
] as const;

// Explore/Activity already live in the primary nav and mobile menu, so the
// account drawer stays account-only, in this order.
const accountLinks = [
  { label: "Profile", href: "/profile/view", icon: CircleUser },
  { label: "Creator Studio", href: "/studio", icon: Brush },
  { label: "Wallet", href: "/app/wallet", icon: Wallet },
  { label: "Watchlist", href: "/watchlist", icon: Heart },
  { label: "Account settings", href: "/connect#account-settings", icon: Settings },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  // Escape dismisses the results list without closing the mobile menu
  // dialog around it; typing or arrowing reopens it. Desktop and mobile
  // share the query, so they share the dismissal too.
  const [searchDismissed, setSearchDismissed] = useState(false);
  const [activeOption, setActiveOption] = useState(-1);
  const desktopSearchRef = useRef<HTMLInputElement>(null);
  const mobileSearchRef = useRef<HTMLInputElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const { account, activeName, accountWallets, onBase, chainId, error: walletError, switchToBase, disconnect } = useWallet();
  const preferredName = usePreferredName(account ?? "");
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [switchError, setSwitchError] = useState<string | null>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const router = useRouter();
  const pathname = usePathname();

  const address = account;
  // Alerts chunk gate: mount only with an account or watched items.
  // The placeholder keeps the exact slot size, so the compact
  // navbar never shifts when alerts mount (connect / first heart).
  const [hasWatchlist, setHasWatchlist] = useState(false);
  useEffect(() => {
    const check = () => setHasWatchlist(watchlistHasItems());
    check();
    window.addEventListener(WATCHLIST_EVENT, check);
    window.addEventListener("storage", check);
    return () => {
      window.removeEventListener(WATCHLIST_EVENT, check);
      window.removeEventListener("storage", check);
    };
  }, []);
  const alertsWanted = Boolean(address) || hasWatchlist;

  // The menu button and drawer exist only below xl: growing past that
  // breakpoint must close the drawer, or it stays modal (scroll-locked,
  // focus-trapped) over the desktop layout with no visible opener.
  useEffect(() => {
    if (!menuOpen) return;
    const query = window.matchMedia("(min-width: 1280px)");
    const onChange = (event: MediaQueryListEvent) => { if (event.matches) setMenuOpen(false); };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [menuOpen]);

  function search(event: React.FormEvent) {
    event.preventDefault();
    const value = query.trim();
    setOpen(false);
    setMenuOpen(false);
    setQuery("");
    // Pasted "<contract>:<tokenId>" opens the item and a bare address
    // opens its collection (the dropdown's first direct route), instead
    // of dumping the pattern into Explore as text.
    const pattern = value ? searchPatternRoutes(value) : null;
    router.push(pattern?.[0]?.href ?? (value ? "/explore/?q=" + encodeURIComponent(value) : "/explore/"));
  }

  /** Combobox keys for both search inputs: arrows move the highlighted
   *  option, Enter opens it, Escape dismisses the list (focus stays in
   *  the input, and the surrounding menu dialog stays open). */
  function searchKeyDown(listId: string) {
    return (event: React.KeyboardEvent<HTMLInputElement>) => {
      const options = Array.from(document.querySelectorAll<HTMLElement>("#" + listId + ' [role="option"]'));
      const listOpen = !searchDismissed && query.trim().length >= 2;
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        if (!searchQueryReady) return;
        event.preventDefault();
        setSearchFocused(true);
        if (!listOpen || !options.length) {
          // Reopen a dismissed (unmounted) list: highlight the first
          // option on ArrowDown once it renders; the clamp in
          // onOptionsChange pulls it back if there are none.
          setSearchDismissed(false);
          setActiveOption(event.key === "ArrowDown" ? 0 : -1);
          return;
        }
        setSearchDismissed(false);
        setActiveOption((current) => {
          const clamped = Math.min(current, options.length - 1);
          const next = event.key === "ArrowDown"
            ? Math.min(options.length - 1, clamped + 1)
            : Math.max(-1, clamped - 1);
          options[next]?.scrollIntoView({ block: "nearest" });
          return next;
        });
      } else if (event.key === "Enter" && listOpen && activeOption >= 0 && options[activeOption]) {
        event.preventDefault();
        options[activeOption].click();
      } else if (event.key === "Escape" && listOpen) {
        // Dismiss only the listbox: stop the event reaching the menu
        // dialog's Escape handler, which would close the whole drawer.
        event.preventDefault();
        event.stopPropagation();
        setSearchDismissed(true);
        setActiveOption(-1);
      }
    };
  }

  const searchQueryReady = query.trim().length >= 2;
  const desktopSearchOpen = searchFocused && searchQueryReady && !searchDismissed;
  const mobileSearchOpen = searchQueryReady && !searchDismissed;

  // Both drawers are modal dialogs: shared focus trap, Escape, scroll
  // lock and focus restore (components/ui/use-dialog.ts).
  useDialog({ open, onClose: () => setOpen(false), containerRef: drawerRef });
  useDialog({
    open: menuOpen,
    onClose: () => setMenuOpen(false),
    containerRef: menuRef,
    initialFocus: "[data-menu-close]",
  });

      async function copyAddress() {
        if (!address) return;
        setCopyFailed(false);
        try {
          await navigator.clipboard.writeText(address);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2000);
        } catch {
          setCopyFailed(true);
        }
      }

      return (
        <>
          {/* z-[90] lifts the whole header stacking context (including the
              wallet panel inside it) above hero z-10 wrappers; the account
              drawer below sits higher still at z-[110]. */}
          <header className="fixed inset-x-0 top-0 z-[90] border-b border-line bg-ink/95 backdrop-blur-xl">
        <div className="wrap relative flex h-[52px] items-center gap-2 px-3 min-[400px]:px-4 sm:h-[56px] sm:gap-5 sm:px-6">
          <div className="flex min-w-0 items-center">
            <Logo small priority />
          </div>

          <form
            onSubmit={search}
            onBlur={(event) => {
              // Focus-within: keep results open while focus is anywhere
              // inside the form (input, clear button, an option).
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                setSearchFocused(false);
                setActiveOption(-1);
              }
            }}
            className="glass relative hidden min-w-[220px] flex-1 items-center rounded-xl border border-line md:flex" role="search">
            <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-faint" />
            <input
              ref={desktopSearchRef}
              data-bare
              value={query}
              onChange={(event) => { setQuery(event.target.value); setActiveOption(-1); setSearchDismissed(false); }}
              onFocus={() => { setSearchFocused(true); setSearchDismissed(false); }}
              onKeyDown={searchKeyDown("navbar-search-results")}
              placeholder="Search tokens, collections and items"
              aria-label="Search tokens, collections and items"
              role="combobox"
              aria-expanded={desktopSearchOpen}
              aria-controls="navbar-search-results"
              aria-activedescendant={desktopSearchOpen && activeOption >= 0 ? "navbar-search-results-option-" + activeOption : undefined}
              aria-autocomplete="list"
              className="h-11 w-full rounded-xl pl-11 pr-11 text-[13.5px] text-paper outline-none placeholder:text-mute"
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => { setQuery(""); setActiveOption(-1); desktopSearchRef.current?.focus(); }}
                className="touch-target focus-ring absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-faint transition hover:text-paper"
              >
                <X size={14} aria-hidden="true" />
              </button>
            ) : null}
            {desktopSearchOpen ? (
              <SearchResults id="navbar-search-results" activeIndex={activeOption} query={query} onActiveChange={setActiveOption} onOptionsChange={(count) => setActiveOption((current) => Math.min(current, count - 1))} onNavigate={() => { setSearchFocused(false); setActiveOption(-1); setQuery(""); }} />
            ) : null}
          </form>

          <nav className="hidden shrink-0 items-center gap-0.5 xl:flex" aria-label="Primary">
            {primary.map(({ label, href, icon: Icon }) => {
              const active = pathname === href || pathname.startsWith(href + "/");
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`focus-ring inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 py-2 text-[13.5px] font-semibold transition hover:bg-paper/[.06] hover:text-paper ${active ? "text-paper" : "text-body"}`}
                >
                  <Icon size={16} aria-hidden="true" />
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex min-w-0 shrink-0 items-center justify-end gap-1 sm:gap-2">
                <button
                  ref={menuButtonRef}
                  type="button"
                  aria-label={menuOpen ? "Close menu" : "Open menu"}
                  aria-haspopup="dialog"
                  aria-controls="navbar-mobile-menu"
                  aria-expanded={menuOpen}
                  onClick={() => { setOpen(false); setMenuOpen((value) => !value); }}
                  className="glass focus-ring inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-paper sm:h-11 sm:w-11 xl:hidden"
                >
                  {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
                </button>
            {/* The alerts slot is always reserved (empty until an
                account/watchlist mounts the button) so the compact bar
                never shifts when alerts appear. */}
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center sm:h-11 sm:w-11">
              {alertsWanted ? <AlertsButton account={address} /> : <span aria-hidden="true" className="h-10 w-10 sm:h-11 sm:w-11" />}
            </span>
            {address ? (
              <button
                type="button"
                aria-label="Account menu"
                aria-haspopup="dialog"
                aria-controls="navbar-account-drawer"
                aria-expanded={open}
                onClick={() => { setMenuOpen(false); setOpen((value) => !value); }}
                className="focus-ring inline-flex h-10 min-w-10 shrink-0 items-center justify-center rounded-full transition hover:opacity-90 sm:h-11 sm:min-w-11"
              >
                <span className="inline-flex sm:hidden"><WalletAvatar address={address} size={32} /></span>
                <span className="hidden sm:inline-flex"><AccountChip address={address} size={32} walletsCount={accountWallets.length} /></span>
              </button>
            ) : (
              <WalletButton className="px-2.5 text-[11.5px] min-[400px]:px-3 min-[400px]:text-[12px]" />
            )}
          </div>
        </div>
      </header>

          {menuOpen && (
            <div className="fixed inset-0 z-[100] xl:hidden" data-menu-root>
              <button
                type="button"
                aria-label="Close menu"
                tabIndex={-1}
                onClick={() => setMenuOpen(false)}
                className="absolute inset-0 cursor-default bg-black/65 backdrop-blur-[2px]"
              />
              <aside
                ref={menuRef}
                id="navbar-mobile-menu"
                role="dialog"
                aria-modal="true"
                aria-label="Menu"
                tabIndex={-1}
                className="fixed bottom-0 right-0 top-0 z-[101] flex w-[min(100%,360px)] flex-col overflow-y-auto overscroll-contain border-l border-line bg-ink px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] shadow-2xl outline-none"
              >
                <div className="flex items-center justify-between gap-3">
                  <Logo small />
                  <button
                    type="button"
                    data-menu-close
                    aria-label="Close menu"
                    onClick={() => setMenuOpen(false)}
                    className="touch-target focus-ring inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-paper transition hover:border-line-strong"
                  >
                    <X size={18} aria-hidden="true" />
                  </button>
                </div>
                <form onSubmit={search} className="glass relative mt-4 flex items-center rounded-xl border border-line md:hidden" role="search">
                  <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-faint" />
                  <input ref={mobileSearchRef} data-bare value={query} onChange={(e) => { setQuery(e.target.value); setActiveOption(-1); setSearchDismissed(false); }} onFocus={() => setSearchDismissed(false)} onKeyDown={searchKeyDown("navbar-mobile-search-results")} placeholder="Search tokens, collections and items" aria-label="Search tokens, collections and items" role="combobox" aria-expanded={mobileSearchOpen} aria-controls="navbar-mobile-search-results" aria-activedescendant={mobileSearchOpen && activeOption >= 0 ? "navbar-mobile-search-results-option-" + activeOption : undefined} aria-autocomplete="list" className="h-11 w-full rounded-xl pl-11 pr-11 text-[14px] text-paper outline-none placeholder:text-mute" />
                  {query ? <button type="button" aria-label="Clear search" onClick={() => { setQuery(""); setActiveOption(-1); mobileSearchRef.current?.focus(); }} className="touch-target focus-ring absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-faint hover:text-paper"><X size={14} aria-hidden="true" /></button> : null}
                </form>
                {mobileSearchOpen ? (
                  <SearchResults id="navbar-mobile-search-results" activeIndex={activeOption} query={query} variant="inline" onActiveChange={setActiveOption} onOptionsChange={(count) => setActiveOption((current) => Math.min(current, count - 1))} onNavigate={() => { setMenuOpen(false); setActiveOption(-1); setQuery(""); }} />
                ) : null}
                <nav className="mt-2 flex-1" aria-label="Menu">
                  {menuSections.map((section) => (
                    <section key={section.heading} className="mt-4">
                      <h2 className="text-[10px] font-semibold uppercase tracking-[.22em] text-faint">{section.heading}</h2>
                      <ul className="mt-1 grid">
                        {section.links.map(({ label, href }) => {
                          const active = pathname === href || pathname.startsWith(href + "/");
                          return (
                            <li key={href}>
                              <Link
                                href={href}
                                onClick={() => setMenuOpen(false)}
                                aria-current={active ? "page" : undefined}
                                className={"focus-ring flex min-h-11 items-center justify-between gap-3 rounded-xl px-2 py-2.5 text-[14.5px] transition hover:bg-paper/[.05] " + (active ? "font-semibold text-paper" : "text-body hover:text-paper")}
                              >
                                <span>{label}</span>
                                <ChevronRight size={14} aria-hidden="true" className="shrink-0 text-faint" />
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  ))}
                </nav>
                {!address ? (
                  <Link
                    href="/connect"
                    onClick={() => setMenuOpen(false)}
                    className="focus-ring mt-5 flex h-11 items-center justify-center gap-2 rounded-full bg-paper text-[13px] font-semibold text-ink transition hover:bg-paper/85"
                  >
                    <LogIn size={15} aria-hidden="true" />
                    Log in / Sign up
                  </Link>
                ) : null}
              </aside>
            </div>
          )}

          {open && (
            <div className="fixed inset-0 z-[110]">
          <button
            type="button"
            aria-label="Close account drawer"
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="absolute inset-0 cursor-default bg-black/65 backdrop-blur-[2px]"
          />
          <aside
            ref={drawerRef}
            id="navbar-account-drawer"
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Account"
            className="fixed bottom-0 right-0 top-0 z-[111] flex w-[min(100%,320px)] flex-col overflow-y-auto overscroll-contain border-l border-line bg-ink pl-6 pr-[max(1.5rem,env(safe-area-inset-right))] pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))] shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <WalletAvatar address={address ?? ""} size={36} />
                <div className="min-w-0">
                  <p className="break-words text-[15px] font-semibold text-paper">{preferredName || activeName || "Wallet"}</p>
                  <p className="mt-0.5 truncate font-mono text-[11px] text-mute" title={address ?? undefined}>
                    {address ? address.slice(0, 6) + "…" + address.slice(-4) : "No wallet yet"}
                  </p>
                  <p className="mt-0.5 text-[11px] text-faint">{address ? (onBase ? "Base" : chainId === null ? "Network unknown" : "Wrong network") : ""}</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close account drawer"
                onClick={() => setOpen(false)}
                className="touch-target focus-ring inline-flex h-8 w-8 items-center justify-center rounded-full text-mute transition hover:text-paper"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            {address ? (
              <div className="mt-5 min-w-0">
                <p className="break-all font-mono text-[11px] leading-5 text-mute">{address}</p>
                <button
                  type="button"
                  onClick={() => void copyAddress()}
                  className="focus-ring mt-2 inline-flex h-11 items-center gap-2 rounded-full border border-line-strong px-3.5 text-[12px] font-medium text-paper transition hover:bg-paper/[.06]"
                >
                  {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                  {copied ? "Copied" : "Copy address"}
                </button>
                {copyFailed ? (
                  <p role="alert" className="mt-2 text-[11px] leading-5 text-gold">
                    Copy is unavailable in this browser. Select the address above to copy it manually.
                  </p>
                ) : null}
                {!onBase ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSwitchError(null);
                      void switchToBase().catch((cause: unknown) =>
                        setSwitchError(cause instanceof Error ? cause.message : "Could not switch to Base."));
                    }}
                    className="focus-ring mt-3 flex w-full min-w-0 items-center gap-3 rounded-xl px-2 py-3 text-left text-[14px] text-gold transition hover:bg-paper/[.05]"
                  >
                    <AlertTriangle size={17} aria-hidden="true" className="shrink-0" />
                    {chainId === null ? "Network unknown — switch to Base" : "Wrong network — switch to Base"}
                  </button>
                ) : null}
                {switchError || walletError ? (
                  <p role="alert" className="mt-2 text-[11px] leading-5 text-gold">
                    {switchError || walletError}
                  </p>
                ) : null}
              </div>
            ) : null}

            <nav className="mt-6 grid gap-1" aria-label="Account">
              {accountLinks.map((item) => {
                const active = pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className="flex min-w-0 items-center gap-3 rounded-xl px-2 py-3 text-[15px] text-paper transition hover:bg-paper/[.05]"
                  >
                    <item.icon size={18} strokeWidth={1.6} aria-hidden="true" className="shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto border-t border-line pt-4">
              {address ? (
                <button
                  type="button"
                  onClick={() => {
                    disconnect();
                    setOpen(false);
                  }}
                  className="focus-ring flex w-full min-w-0 items-center gap-3 rounded-xl px-2 py-3 text-left text-[14px] text-body transition hover:bg-paper/[.05] hover:text-paper"
                >
                  <LogOut size={17} aria-hidden="true" className="shrink-0" />
                  Disconnect wallet
                </button>
              ) : null}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

