"use client";

/**
 * Token logo, served from the site itself (public/tokens), with the chain's own logo as a
 * badge at the corner and a letter fallback when a token file is missing or fails to load.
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

/** Chain badge images, from each chain's own brand assets. */
const CHAIN_BADGE: Record<string, string> = { base: "/tokens/base.png" };

export function TokenIcon({
  symbol,
  address,
  size = 20,
  chain,
}: {
  symbol: string;
  address?: string;
  size?: number;
  chain?: keyof typeof CHAIN_BADGE;
}) {
  const key = ((address ?? symbol) || "").toLowerCase();
  const url = LOGOS[key] ?? LOGOS[symbol.toLowerCase()] ?? null;
  const [failed, setFailed] = useState(false);

  const mark = !url || failed ? (
    <span
      className="grid place-items-center rounded-full border border-line bg-ink text-[10px] font-semibold uppercase text-paper"
      style={{ width: size, height: size }}
    >
      {symbol.slice(0, 1)}
    </span>
  ) : (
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

  const badge = chain ? CHAIN_BADGE[chain] : null;
  if (!badge) return mark;

  const badgeSize = Math.max(12, Math.round(size * 0.52));
  return (
    <span className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
      {mark}
      <span
        className="absolute overflow-hidden rounded-full border border-ink bg-ink"
        style={{ width: badgeSize, height: badgeSize, right: -2, bottom: -2 }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={badge} alt="" style={{ width: badgeSize, height: badgeSize }} />
      </span>
    </span>
  );
}
