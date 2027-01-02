"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Circuitry } from "@/components/ui/circuitry";
import { Logo } from "@/components/layout/logo";
import { SITE_ORIGIN } from "@/lib/seo";

const COLUMNS = [
  {
    heading: "Marketplace",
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

export function Footer() {
  const pathname = usePathname();
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;

  return (
    <footer className={"relative mt-auto overflow-hidden border-t border-line" + (path.startsWith("/app") ? " pb-24" : "")}>
      <Circuitry variant="footer" />
      <div className="wrap relative z-10 py-6 text-[11px] text-faint sm:py-10">
        <div className="mb-5 flex sm:mb-8"><Logo small /></div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4 sm:gap-y-8">
          {COLUMNS.map((column) => (
            <div key={column.heading} className="min-w-0">
              <h2 className="text-[10px] font-semibold uppercase tracking-[.22em] text-faint">
                {column.heading}
              </h2>
              <ul className="mt-1 grid">
                {column.links.map(({ label, href }) => {
                  const active = path === href || path.startsWith(href + "/");
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={active ? "page" : undefined}
                        className={
                          "focus-ring flex min-h-[34px] items-center sm:min-h-11 rounded text-[12.5px] transition hover:text-paper " +
                          (active ? "font-semibold text-paper" : "text-mute")
                        }
                      >
                        {label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
        <div className="mt-4 flex flex-col gap-1 border-t border-line pt-4 sm:mt-6 sm:pt-5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <span>© {new Date().getFullYear()} VECTOLITH</span>
          <span>Built for art and the people who collect it.</span>
        </div>
        <p className="mt-3 max-w-[560px] text-[11px] leading-5 text-faint">
          PLUCO · <span className="text-mute">{SITE_ORIGIN.replace("https://", "")}</span>. Check the address before signing. PLUCO will never ask for your seed phrase or private key; any site or message that does is not PLUCO.
        </p>
      </div>
    </footer>
  );
}

