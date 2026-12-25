"use client";

/**
 * App-only bottom navigation: a glass pill over the app pages.
 * Home, Feed, Explore, Portfolio plus search.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Home, Search, Users, Wallet } from "lucide-react";

const ITEMS = [
  { href: "/app", label: "Home", icon: Home },
  { href: "/app/feed", label: "Feed", icon: Users },
  { href: "/app/explore", label: "Explore", icon: Compass },
  { href: "/app/wallet", label: "Portfolio", icon: Wallet },
] as const;

export function AppBottomNav() {
  const pathname = usePathname();

  return (
    <nav className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
      <div className="glass pointer-events-auto flex items-center gap-1 rounded-full px-2 py-1.5">
        {ITEMS.map((item) => {
          const active = item.href === "/app" ? pathname === "/app" : pathname.startsWith(item.href);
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
        <Link href="/app/explore" aria-label="Search" className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-paper">
          <Search size={17} strokeWidth={1.6} />
        </Link>
      </div>
    </nav>
  );
}
