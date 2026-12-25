"use client";

/**
 * Token logo. Uses the issuer's mark for the well-known Base tokens and falls back to a
 * letter badge for anything else or if the image fails to load.
 */

import { useState } from "react";

/** Well-known tokens on Base: address (lowercase) -> logo. */
const LOGOS: Record<string, string> = {
  eth: "https://assets.coingecko.com/coins/images/279/small/ethereum.png",
  weth: "https://assets.coingecko.com/coins/images/279/small/ethereum.png",
  "0x4200000000000000000000000000000000000006": "https://assets.coingecko.com/coins/images/279/small/ethereum.png",
  usdc: "https://assets.coingecko.com/coins/images/6319/small/usdc.png",
  "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913": "https://assets.coingecko.com/coins/images/6319/small/usdc.png",
  usdt: "https://assets.coingecko.com/coins/images/325/small/Tether.png",
  "0xfde4c96c8593536e31f229ea8f37b2ada2699bb2": "https://assets.coingecko.com/coins/images/325/small/Tether.png",
  dai: "https://assets.coingecko.com/coins/images/9956/small/Badge_Dai.png",
  "0x50c5725949a6f0c72e6c4a641f24049a917db0cb": "https://assets.coingecko.com/coins/images/9956/small/Badge_Dai.png",
  cbbtc: "https://assets.coingecko.com/coins/images/40143/small/cbbtc.webp",
};

export function TokenIcon({ symbol, address, size = 20 }: { symbol: string; address?: string; size?: number }) {
  const key = (address ?? symbol).toLowerCase();
  const url = LOGOS[key] ?? LOGOS[symbol.toLowerCase()] ?? null;
  const [failed, setFailed] = useState(false);

  if (!url || failed) {
    return (
      <span
        className="inline-grid place-items-center rounded-full border border-line bg-ink text-[10px] font-semibold uppercase text-paper"
        style={{ width: size, height: size }}
      >
        {symbol.slice(0, 1)}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={symbol}
      width={size}
      height={size}
      onError={() => setFailed(true)}
      className="rounded-full"
      style={{ width: size, height: size }}
    />
  );
}
