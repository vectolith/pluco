import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(root, path), "utf8");

test("Privy is not idle-preloaded for browse-only visitors", () => {
  const provider = read("components/account/wallet-provider.tsx");
  assert.doesNotMatch(provider, /requestIdleCallback/);
  assert.match(provider, /storedWallet\(\) === "privy" \|\| privyIntent\(\) \|\| isPrivyWriteRoute\(pathname\)/);
  assert.match(provider, /preloadPrivy/);
  // Sign-in intent preloads: header buttons + opened panel + button list.
  const button = read("components/account/wallet-button.tsx");
  assert.match(button, /onMouseEnter=\{preloadPrivy\}/);
  assert.match(button, /onFocus=\{preloadPrivy\}/);
  assert.match(button, /onPointerDown=\{preloadPrivy\}/);
  assert.match(read("components/account/wallet-buttons.tsx"), /preloadPrivy\(\)/);
  // Honest failure path survives: a wanted-but-never-ready SDK fails.
  assert.match(provider, /Sign-in did not load\. Tap Continue to retry/);
});

test("alerts chunk mounts only with an account or watchlist", () => {
  const navbar = read("components/layout/navbar.tsx");
  assert.match(navbar, /alertsWanted = Boolean\(address\) \|\| hasWatchlist/);
  assert.match(navbar, /watchlistHasItems\(\)/);
  // Same-size placeholder keeps the compact navbar slot.
  assert.match(navbar, /inline-flex h-10 w-10 sm:h-11 sm:w-11/);
});

test("catalog/ethers load dynamically, revalidation idles behind SWR paint", () => {
  const hook = read("lib/market/use-catalog.ts");
  assert.match(hook, /import\("\.\/catalog"\)/);
  assert.doesNotMatch(hook, /import \{ Catalog, loadCatalog \}/);
  assert.match(hook, /requestIdleCallback/);
  assert.match(hook, /from "@\/lib\/rpc-errors"/);
  const stats = read("lib/market/use-activity-stats.ts");
  assert.match(stats, /import\("\.\/activity"\)/);
});

test("framer-motion is gone; reveal is IntersectionObserver + CSS", () => {
  const pkg = JSON.parse(read("package.json"));
  assert.equal(pkg.dependencies["framer-motion"], undefined);
  assert.equal(pkg.dependencies["@tailwindcss/postcss"], undefined);
  assert.ok(pkg.devDependencies["@tailwindcss/postcss"]);
  const reveal = read("components/ui/reveal.tsx");
  assert.doesNotMatch(reveal, /framer-motion/);
  assert.match(reveal, /IntersectionObserver/);
  assert.match(reveal, /prefers-reduced-motion/);
  assert.match(read("app/globals.css"), /\.reveal-hidden \{ opacity: 0; transform: translateY\(26px\); visibility: hidden; \}/);
});

test("token icons are lossless WebP, lazy, and every referenced file exists", () => {
  const tokens = read("lib/tokens.ts");
  const refs = [...tokens.matchAll(/"(\/tokens\/[a-z0-9]+\.webp)"/g)].map((m) => m[1]);
  assert.ok(refs.length >= 40);
  for (const ref of new Set(refs)) {
    assert.ok(existsSync(join(root, "public", ref)), `missing ${ref}`);
  }
  assert.doesNotMatch(tokens, /\/tokens\/[a-z0-9]+\.png/);
  const icon = read("components/ui/token-icon.tsx");
  assert.match(icon, /loading="lazy"/);
  assert.match(icon, /decoding="async"/);
});

test("chains and manifest have cache rules in _headers and next.config", () => {
  const headers = read("public/_headers");
  assert.match(headers, /\/chains\/\*\n(?:[ \t]+.+\n)*?[ \t]+Cache-Control: public, max-age=604800/);
  assert.match(headers, /\/manifest\.webmanifest\n(?:[ \t]+.+\n)*?[ \t]+Cache-Control: public, max-age=86400/);
  const config = read("next.config.ts");
  assert.match(config, /source: "\/chains\/:path\*"/);
  assert.match(config, /source: "\/manifest\.webmanifest"/);
});

test("activity and collection detail batch inner reads via multicall", () => {
  const activity = read("lib/market/activity.ts");
  assert.match(activity, /multicall\(listingIds\.map/);
  assert.match(activity, /multicall\(offerIds\.map/);
  assert.match(activity, /decodeFailures \+= 1/);
  const onchain = read("lib/onchain.ts");
  assert.match(onchain, /probe\("royaltyInfo"/);
  const owned = read("lib/market/owned.ts");
  assert.match(owned, /mapBounded\(collections, 4/);
});

test("pair lists refresh every five minutes and ETH/USD reuses the WETH feed", async () => {
  const { PAIR_LIST_INTERVAL_MS } = await import("../lib/token-prices.ts");
  assert.equal(PAIR_LIST_INTERVAL_MS, 300_000);
  assert.match(read("lib/token-prices.ts"), /noteFeedEthUsd\(/);
  assert.match(read("lib/eth-price.ts"), /freshFeedRate\(\) !== null/);
});

test("OHLCV cache is per pair+side+timeframe with a bounded TTL", async () => {
  const { ohlcvCacheKey, readOhlcvCache, writeOhlcvCache, OHLCV_CACHE_MS } =
    await import("../lib/token-chart.ts");
  const key = ohlcvCacheKey("0xABC", "quote", "24H");
  assert.equal(key, "0xabc:quote:24H");
  const points = [{ t: 1, close: 2 }];
  writeOhlcvCache(key, points, 1_000);
  assert.deepEqual(readOhlcvCache(key, 1_000 + OHLCV_CACHE_MS - 1), points);
  assert.equal(readOhlcvCache(key, 1_000 + OHLCV_CACHE_MS), null);
  assert.equal(readOhlcvCache(ohlcvCacheKey("0xabc", "base", "24H"), 1_000), null);
});

test("1s clocks live in leaf components, not whole pages", () => {
  const detail = read("components/market/token-detail.tsx");
  assert.doesNotMatch(detail, /setInterval\(\(\) => setClock/);
  assert.match(detail, /<LiveIndicator feed=\{feed\} \/>/);
  const panel = read("components/account/wallet-panel.tsx");
  assert.match(panel, /const QuoteCountdown = memo\(/);
  assert.doesNotMatch(panel, /\[clock, setClock\]/);
});
