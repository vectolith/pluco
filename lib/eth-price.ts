"use client";

import { useEffect, useSyncExternalStore } from "react";
import { formatUsdValue } from "./market/format.ts";
import { withRpcRetry } from "./rpc-retry.ts";

/**
 * Live ETH/USD rate for approximate USD price labels.
 *
 * The rate comes from CoinGecko's public simple/price endpoint and is
 * shared by every mounted surface: one in-flight request, cached for
 * 60 seconds (success or failure, so a rate-limited or unreachable
 * CoinGecko is not hammered by a grid of cards). On any failure the
 * rate is null and the UI hides USD entirely — a stale or invented
 * rate is never shown.
 *
 * CSP: next.config.ts sends a report-only policy whose connect-src
 * already allows https: wholesale, so api.coingecko.com needs no
 * extra entry. If that policy is ever tightened to an enumerated
 * host list, https://api.coingecko.com must be added there.
 */

export const ETH_USD_ENDPOINT =
  "https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd";

/** How long a fetched rate (or a failure) is reused before refetching. */
export const ETH_USD_CACHE_MS = 60_000;

const FETCH_TIMEOUT_MS = 8_000;

/** Extract the USD rate from a CoinGecko simple/price payload, or null. */
export function parseEthUsdResponse(json: unknown): number | null {
  if (!json || typeof json !== "object" || Array.isArray(json)) return null;
  const ethereum = (json as Record<string, unknown>).ethereum;
  if (!ethereum || typeof ethereum !== "object" || Array.isArray(ethereum)) return null;
  const usd = (ethereum as Record<string, unknown>).usd;
  if (typeof usd !== "number" || !Number.isFinite(usd) || usd <= 0) return null;
  return usd;
}

/**
 * Format an ETH amount as approximate USD ("$1,500", "$42.50",
 * "<$0.01"), or null when either input is missing/invalid so callers
 * render nothing instead of a made-up figure. Formatting itself lives in
 * lib/market/format (formatUsdValue), shared with every USD surface.
 */
export function formatUsd(
  ethAmount: number | null | undefined,
  rate: number | null | undefined
): string | null {
  if (ethAmount === null || ethAmount === undefined || !Number.isFinite(ethAmount) || ethAmount < 0) {
    return null;
  }
  if (rate === null || rate === undefined || !Number.isFinite(rate) || rate <= 0) return null;
  return formatUsdValue(ethAmount * rate);
}

export type EthUsdState = {
  /** USD per ETH, or null when unavailable (loading, failed, rate-limited). */
  rate: number | null;
  available: boolean;
};

const UNAVAILABLE: EthUsdState = { rate: null, available: false };

let state: EthUsdState = UNAVAILABLE;
let settledAt = 0;
/**
 * ETH/USD published by the token-prices feed (WETH pool price) while
 * that feed is mounted. When fresh it wins and CoinGecko is not
 * polled at all; browse surfaces without the feed keep the direct
 * CoinGecko path below.
 */
let feedRate: { rate: number; at: number } | null = null;
const FEED_FRESH_MS = 90_000;

export function noteFeedEthUsd(rate: number | null): void {
  if (rate === null || !Number.isFinite(rate) || rate <= 0) return;
  const changed = !feedRate || feedRate.rate !== rate;
  feedRate = { rate, at: Date.now() };
  if (changed) {
    snapshotCache = null;
    for (const listener of listeners) listener();
  }
}

function freshFeedRate(): number | null {
  return feedRate && Date.now() - feedRate.at < FEED_FRESH_MS ? feedRate.rate : null;
}
let inFlight: Promise<void> | null = null;
const listeners = new Set<() => void>();

function setState(next: EthUsdState) {
  if (state.rate === next.rate && state.available === next.available) return;
  state = next;
  snapshotCache = null;
  for (const listener of listeners) listener();
}

async function fetchRate(): Promise<void> {
  try {
    const rate = await withRpcRetry(async () => {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
      try {
        const response = await fetch(ETH_USD_ENDPOINT, {
          headers: { accept: "application/json" },
          credentials: "omit",
          referrerPolicy: "no-referrer",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("CoinGecko responded " + response.status + (response.status === 429 ? " rate limit" : ""));
        return parseEthUsdResponse(await response.json());
      } finally {
        window.clearTimeout(timer);
      }
    }, { attempts: 3, baseDelayMs: 800 });
    if (rate === null) throw new Error("CoinGecko payload had no usable ETH/USD rate");
    setState({ rate, available: true });
  } catch {
    // Any failure — offline, timeout, 429, malformed payload — hides USD.
    // A previously shown rate is dropped rather than left to go stale.
    setState(UNAVAILABLE);
  } finally {
    settledAt = Date.now();
    inFlight = null;
  }
}

function ensureFresh() {
  if (typeof window === "undefined" || inFlight) return;
  // The token-prices WETH feed already supplies a fresh rate.
  if (freshFeedRate() !== null) return;
  if (settledAt !== 0 && Date.now() - settledAt < ETH_USD_CACHE_MS) return;
  inFlight = fetchRate();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/**
 * Shared ETH/USD rate. Fetches on first mount, reuses the result for
 * 60 seconds across all components, and revalidates on a 60-second
 * tick while any consumer stays mounted so a long-lived page does not
 * keep showing an old rate.
 */
let snapshotCache: { feed: number | null; base: EthUsdState; value: EthUsdState } | null = null;
function currentSnapshot(): EthUsdState {
  const feed = freshFeedRate();
  if (snapshotCache && snapshotCache.feed === feed && snapshotCache.base === state) {
    return snapshotCache.value;
  }
  const value = feed !== null ? { rate: feed, available: true } : state;
  snapshotCache = { feed, base: state, value };
  return value;
}

export function useEthUsd(): EthUsdState {
  const snapshot = useSyncExternalStore(
    subscribe,
    currentSnapshot,
    () => UNAVAILABLE
  );
  useEffect(() => {
    ensureFresh();
    const timer = window.setInterval(ensureFresh, ETH_USD_CACHE_MS);
    return () => window.clearInterval(timer);
  }, []);
  return snapshot;
}
