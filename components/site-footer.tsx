"use client";

import { usePathname } from "next/navigation";
import { Footer } from "./footer";

/** The site footer; the app pages do not show it. */
export function SiteFooter() {
  const pathname = usePathname();
  if (pathname.startsWith("/app")) return null;
  return <Footer />;
}
