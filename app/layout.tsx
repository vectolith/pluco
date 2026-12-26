import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./glass.css";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { MotionProvider } from "@/components/motion-provider";
import { WalletProvider } from "@/components/wallet-provider";
import { AccountGate } from "@/components/account-gate";
import { asset } from "@/lib/asset";

const body = localFont({
  src: "../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  variable: "--font-body",
  weight: "100 900",
});
const heading = localFont({
  src: "../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
  variable: "--font-heading",
  weight: "300 700",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://pluco.pages.dev"),
  title: {
    default: "PLUCO | Discover, collect and sell art on Base",
    template: "%s | PLUCO",
  },
  description:
    "Discover digital art, explore collections, and collect or sell artwork on Base.",
  applicationName: "PLUCO",
  openGraph: {
    type: "website",
    siteName: "PLUCO",
    title: "PLUCO | Discover, collect and sell art on Base",
    description:
      "Discover digital art, explore collections, and collect or sell artwork on Base.",
    url: "/",
    images: [
      {
            url: asset("/og/pluco.png"),
        width: 1200,
        height: 630,
        alt: "PLUCO — discover and collect art on Base",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PLUCO | Mint, buy and sell art on Base",
    description:
      "Discover digital art, explore collections, and collect or sell artwork on Base.",
        images: [asset("/og/pluco.png")],
  },
  alternates: { canonical: "/" },
      icons: {
        icon: [
          { url: asset("/brand/pluco-badge.png"), type: "image/png" },
          { url: asset("/brand/pluco-tile-dark.png"), type: "image/png", media: "(prefers-color-scheme: dark)" },
          { url: asset("/brand/pluco-tile-light.png"), type: "image/png", media: "(prefers-color-scheme: light)" },
        ],
        apple: [{ url: asset("/brand/pluco-badge.png"), type: "image/png" }],
      },
      manifest: asset("/manifest.webmanifest"),
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f6f4" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${body.variable} ${heading.variable}`}>
      <body className="flex min-h-screen flex-col">
        <WalletProvider>
          <MotionProvider>
            <AccountGate>
              <Navbar />
              <div className="flex w-full flex-1 flex-col">{children}</div>
              <SiteFooter />
            </AccountGate>
          </MotionProvider>
        </WalletProvider>
      </body>
    </html>
  );
}
