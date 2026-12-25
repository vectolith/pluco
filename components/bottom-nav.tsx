"use client";

/**
 * Bottom navigation: glass pill floating over the page, like the reference wallets.
 * Home, Feed, Explore, Portfolio plus a search button.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Home, Search, Users, Wallet } from "lucide-react";

const ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/community", label: "Feed", icon: Users },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/wallet", label: "Portfolio", icon: Wallet },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="pointer-events-none sticky bottom-4 z-40 flex w-full justify-center px-4">
      <div
        style={{
          backdropFilter: "blur(20px) saturate(160%)",
          WebkitBackdropFilter: "blur(20px) saturate(160%)",
          background: "rgba(255,255,255,0.07)",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.18), 0 8px 32px rgba(0,0,0,0.45)",
        }}
        className="pointer-events-auto flex items-center gap-1 rounded-full border border-white/10 px-2 py-1.5"
      >
        {ITEMS.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={
                active
                  ? "flex min-w-[68px] flex-col items-center gap-0.5 rounded-full bg-white/10 px-3 py-1.5 text-[10px] text-paper"
                  : "flex min-w-[68px] flex-col items-center gap-0.5 rounded-full px-3 py-1.5 text-[10px] text-mute"
              }
            >
              <Icon size={18} strokeWidth={1.6} />
              {item.label}
            </Link>
          );
        })}
        <Link
          href="/explore"
          aria-label="Search"
          className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-paper"
        >
          <Search size={17} strokeWidth={1.6} />
        </Link>
      </div>
    </nav>
  );
}
