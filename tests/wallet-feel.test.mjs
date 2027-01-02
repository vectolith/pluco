import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");

// Wallet-feel pass 2027-01-01: the wallet home reads like a wallet
// (balance hero, action row, Assets/NFTs/Activity tabs, one asset
// list), not a stacked admin page of per-chain cards.
test("wallet hero: avatar, short-address copy, total balance, hide toggle", () => {
  const page = read("app/app/wallet/page.tsx");
  assert.match(page, /<WalletAvatar address=\{account\} size=\{40\} \/>/);
  assert.match(page, /shortAddress\(account\)/);
  assert.match(page, /Total balance/);
  assert.match(page, /formatUsdValue\(knownTotalUsd\)/);
  assert.match(page, /aria-label=\{hideBalance \? "Show balance" : "Hide balance"\}/);
  // The old admin-page heading is gone.
  assert.doesNotMatch(page, /uppercase tracking-\[\.28em\] text-faint">Portfolio/);
});

test("wallet action row: Send, Receive, Swap, Activity all real", () => {
  const page = read("app/app/wallet/page.tsx");
  assert.match(page, /aria-label="Wallet actions"/);
  assert.match(page, /label: "Send", panel: "send" as const/);
  assert.match(page, /label: "Receive", panel: "receive" as const/);
  assert.match(page, /href="\/trade\/"/);
  // Panels behind their buttons only, never always expanded.
  assert.match(page, /useState<"send" \| "receive" \| null>\(null\)/);
  assert.match(page, /account && openPanel === "send"/);
  assert.match(page, /account && openPanel === "receive"/);
  assert.match(page, /aria-expanded=\{openPanel === action\.panel\}/);
  assert.match(page, /setTab\("activity"\)/);
  assert.match(page, /id="wallet-send"/);
  assert.match(page, /id="wallet-receive"/);
  // No fake Buy: pluco does not sell crypto.
  assert.doesNotMatch(page, /label: "Buy"/);
});

test("Assets/NFTs/Activity tabs gate their sections", () => {
  const page = read("app/app/wallet/page.tsx");
  assert.match(page, /role="tablist" aria-label="Wallet"/);
  assert.match(page, /account && tab === "assets"/);
  assert.match(page, /account && tab === "nfts"/);
  assert.match(page, /account && tab === "activity"/);
  // NFT/activity sections exist exactly once each (tab versions only).
  assert.equal((page.match(/aria-label="NFT holdings"/g) ?? []).length, 1);
  assert.equal((page.match(/aria-label="Wallet activity"/g) ?? []).length, 1);
});

test("one asset list sorted by value, zero hidden, search, empty state", () => {
  const page = read("app/app/wallet/page.tsx");
  assert.match(page, /assetRows\.sort\(\(a, b\) =>/);
  assert.match(page, /if \(raw === 0n && !\(showZero && isNative\)\) continue;/);
  assert.match(page, /placeholder="Search assets"/);
  assert.match(page, /No crypto yet/);
  assert.match(page, /Show zero balances/);
  // Per-network detail still available, collapsed instead of stacked.
  assert.match(page, /Balances by network/);
  assert.match(page, /<details className="group mt-4 rounded-2xl border border-line bg-surface">/);
});

test("nav calls it Wallet, not Portfolio", () => {
  assert.match(read("components/layout/app-bottom-nav.tsx"), /label: "Wallet"/);
  assert.match(read("components/layout/navbar.tsx"), /label: "Wallet", href: "\/app\/wallet"/);
});
