"use client";

/**
 * Token logo. Uses the issuer's mark for the well-known tokens on the chains PLUCO supports
 * and falls back to a letter badge for anything else or if the image fails to load.
 */

import { useState } from "react";

/** Well-known tokens: address (lowercase) -> logo. */
const LOGOS: Record<string, string> = {
  eth: "https://assets.coingecko.com/coins/images/279/small/ethereum.png",
  weth: "https://assets.coingecko.com/coins/images/279/small/ethereum.png",
  "0x4200000000000000000000000000000000000006": "https://assets.coingecko.com/coins/images/279/small/ethereum.png",
  "0x0bd7d308f8e1639fab988df18a8011f41eacad73": "https://assets.coingecko.com/coins/images/279/small/ethereum.png",
  usdc: "https://assets.coingecko.com/coins/images/6319/small/usdc.png",
  "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913": "https://assets.coingecko.com/coins/images/6319/small/usdc.png",
  usdt: "https://assets.coingecko.com/coins/images/325/small/Tether.png",
  "0xfde4c96c8593536e31f229ea8f37b2ada2699bb2": "https://assets.coingecko.com/coins/images/325/small/Tether.png",
  dai: "https://assets.coingecko.com/coins/images/9956/small/Badge_Dai.png",
  "0x50c5725949a6f0c72e6c4a641f24049a917db0cb": "https://assets.coingecko.com/coins/images/9956/small/Badge_Dai.png",
  cbbtc: "https://assets.coingecko.com/coins/images/40143/small/cbbtc.webp",
  usdg: "https://424565.fs1.hubspotusercontent-na1.net/hubfs/424565/GDN_USDG_Token_32x32.png",
  "0x5fc5360d0400a0fd4f2af552add042d716f1d168": "https://424565.fs1.hubspotusercontent-na1.net/hubfs/424565/GDN_USDG_Token_32x32.png",
};

/** Known by address, shown as a letter badge until a logo is mapped. */
const KNOWN_SYMBOLS: Record<string, string> = {};

export function TokenIcon({ symbol, address, size = 20 }: { symbol: string; address?: string; size?: number }) {
  const key = (address ?? symbol).toLowerCase();
  const label = KNOWN_SYMBOLS[key] ?? symbol;
  const url = LOGOS[key] ?? LOGOS[label.toLowerCase()] ?? null;
  const [failed, setFailed] = useState(false);

  if (!url || failed) {
    return (
      <span
        className="inline-grid place-items-center rounded-full border border-line bg-ink text-[10px] font-semibold uppercase text-paper"
        style={{ width: size, height: size }}
      >
        {label.slice(0, 1)}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={label}
      width={size}
      height={size}
      onError={() => setFailed(true)}
      className="rounded-full"
      style={{ width: size, height: size }}
    />
  );
}
