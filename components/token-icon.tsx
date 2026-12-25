"use client";

/**
 * Token logo. Logos are served from the site itself (public/tokens) so they always load;
 * anything without a file falls back to a letter badge.
 */

import { useState } from "react";

const LOGOS: Record<string, string> = {
  eth: "/tokens/eth.png",
  weth: "/tokens/eth.png",
  "0x4200000000000000000000000000000000000006": "/tokens/eth.png",
  "0x0bd7d308f8e1639fab988df18a8011f41eacad73": "/tokens/eth.png",
  usdc: "/tokens/usdc.png",
  "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913": "/tokens/usdc.png",
  usdt: "/tokens/usdt.png",
  "0xfde4c96c8593536e31f229ea8f37b2ada2699bb2": "/tokens/usdt.png",
  dai: "/tokens/dai.png",
  "0x50c5725949a6f0c72e6c4a641f24049a917db0cb": "/tokens/dai.png",
  cbbtc: "/tokens/cbbtc.webp",
  "0xcbb7c0000ab88b473b1f5afd9ef808440eed33bf": "/tokens/cbbtc.webp",
  usdg: "/tokens/usdg.png",
  "0x5fc5360d0400a0fd4f2af552add042d716f1d168": "/tokens/usdg.png",
};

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
