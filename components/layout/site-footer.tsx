"use client";

import { usePathname } from "next/navigation";
import { Footer } from "@/components/layout/footer";

/**
 * Footer is marketing/public only. App surfaces (app, profile/portfolio,
 * wallet, connect/account, studio, claims, watchlist) never show it.
 */
const NO_FOOTER_PREFIXES = ["/app", "/profile", "/wallet", "/connect", "/studio", "/claims", "/watchlist"];

export function SiteFooter() {
  const pathname = usePathname();
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (NO_FOOTER_PREFIXES.some((prefix) => path === prefix || path.startsWith(prefix + "/"))) return null;
  return <Footer />;
}
