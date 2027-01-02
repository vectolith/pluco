import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const bridge = readFileSync(new URL("../components/account/privy-bridge.tsx", import.meta.url), "utf8");
const settings = readFileSync(new URL("../components/account/account-settings.tsx", import.meta.url), "utf8");

// lib/wallet/link-wallet.ts is TypeScript; mirror its pure logic here
// the same way other suites mirror lib helpers, and pin the source.
const helper = readFileSync(new URL("../lib/wallet/link-wallet.ts", import.meta.url), "utf8");

function metamaskDappDeepLink(pageUrl) {
  let url;
  try { url = new URL(pageUrl); } catch { return null; }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  return "https://metamask.app.link/dapp/" + url.host + url.pathname + url.search;
}

test("MetaMask deep link opens the page in the MetaMask app, not metamask.com", () => {
  assert.equal(
    metamaskDappDeepLink("https://pluco.vectolith.workers.dev/app/settings/?tab=account"),
    "https://metamask.app.link/dapp/pluco.vectolith.workers.dev/app/settings/?tab=account",
  );
  assert.equal(metamaskDappDeepLink("javascript:alert(1)"), null);
  assert.equal(metamaskDappDeepLink("not a url"), null);
  assert.match(helper, /metamask\.app\.link\/dapp\//);
});

test("Privy link-wallet modal has WalletConnect enabled with a project id", () => {
  assert.doesNotMatch(bridge, /disableAllExternalWallets/);
  assert.match(bridge, /walletConnectCloudProjectId/);
  assert.match(bridge, /externalWallets: \{ walletConnect: \{ enabled: true \} \}/);
  assert.match(bridge, /walletList: \["metamask", "coinbase_wallet", "wallet_connect", "detected_wallets"\]/);
  // Sign-in itself stays email/Google/passkey only.
  assert.match(bridge, /loginMethods: \["email", "google", "passkey"\]/);
});

test("wallet linking times out with an escape message instead of trapping", () => {
  assert.match(helper, /LINK_WALLET_TIMEOUT_MS = 90_000/);
  assert.match(helper, /MetaMask did not respond\. Close that prompt/);
  assert.match(bridge, /LINK_WALLET_TIMEOUT_MESSAGE/);
  assert.match(bridge, /clearLinkWalletTimer/);
});

test("settings offers the MetaMask app fallback beside Link a wallet", () => {
  assert.match(settings, /Open in MetaMask app/);
  assert.match(settings, /metamaskDappDeepLink\(window\.location\.href\)/);
  assert.doesNotMatch(settings, /set-state-in-effect/);
  assert.match(settings, /keep it installed and unlocked/);
});

function metamaskWalletConnectDeepLink(uri) {
  if (typeof uri !== "string" || !uri.startsWith("wc:")) return null;
  return "https://metamask.app.link/wc?uri=" + encodeURIComponent(uri);
}

test("mobile link deep-links the WalletConnect URI into MetaMask popup", () => {
  assert.equal(
    metamaskWalletConnectDeepLink("wc:abc@2?relay-protocol=irn&symKey=xyz"),
    "https://metamask.app.link/wc?uri=" +
      encodeURIComponent("wc:abc@2?relay-protocol=irn&symKey=xyz"),
  );
  assert.equal(metamaskWalletConnectDeepLink("https://example.com"), null);
  assert.match(helper, /metamask\.app\.link\/wc\?uri=/);
  // Headless route: pair ourselves, deep-link on display_uri, sign
  // SIWE in MetaMask, link via useLinkWithSiwe — no Privy modal wait.
  assert.match(bridge, /useLinkWithSiwe/);
  assert.match(bridge, /shouldUseMetaMaskDeepLinkLink/);
  assert.match(bridge, /connectWalletConnect\(\s*projectId,\s*false,/);
  assert.match(bridge, /metamaskWalletConnectDeepLink\(uri\)/);
  // Tap anchor, not a JS redirect: iOS blocks JS universal links.
  assert.match(bridge, /setLinkAction\(\{ label: "Approve in MetaMask", href: deepLink \}\)/);
  assert.doesNotMatch(bridge, /window\.location\.href = deepLink/);
  assert.match(bridge, /generateSiweMessage/);
  assert.match(bridge, /personal_sign/);
  assert.match(bridge, /linkWithSiwe\(\{/);
  assert.match(bridge, /connectorType: "wallet_connect_v2"/);
  assert.match(settings, /linkStatus/);
});

const pickerLib = readFileSync(new URL("../lib/wallet/network-picker.ts", import.meta.url), "utf8");
const pickerUi = readFileSync(new URL("../components/account/network-picker.tsx", import.meta.url), "utf8");
const walletPage = readFileSync(new URL("../app/app/wallet/page.tsx", import.meta.url), "utf8");
const walletSend = readFileSync(new URL("../components/account/wallet-send.tsx", import.meta.url), "utf8");
const walletHub = readFileSync(new URL("../components/account/wallet-hub.tsx", import.meta.url), "utf8");

test("send/receive networks filtered to token availability with official logos", () => {
  assert.match(pickerLib, /networksForToken/);
  assert.match(pickerLib, /sendNetworksForSymbol/);
  assert.match(pickerLib, /CHAIN_TOKENS/);
  assert.match(pickerUi, /ChainIcon/);
  assert.match(walletPage, /NetworkPicker/);
  assert.match(walletPage, /networksForToken\(receiveToken\)/);
  assert.match(walletSend, /sendNetworksForSymbol\(assets, selected\.symbol\)/);
  assert.match(walletHub, /networksForToken\(receiveToken\)/);
});

test("disconnect wallet spaced from recovery section", () => {
  assert.match(walletHub, /mt-10 border-t border-line pt-8"><WalletRecovery/);
});

test("injected MetaMask browser links headlessly to existing account, no Privy login modal", () => {
  // Injected provider branch runs before the mobile deep-link branch
  // and before any linkWallet() modal call.
  const injectedAt = bridge.indexOf("eth_requestAccounts");
  const deepLinkAt = bridge.indexOf("shouldUseMetaMaskDeepLinkLink({");
  assert.ok(injectedAt > 0 && deepLinkAt > injectedAt);
  assert.match(bridge, /connectorType: "injected"/);
  assert.match(bridge, /injectedWalletClientType\(injected\)/);
  assert.match(bridge, /LINK_WALLET_INJECTED_MESSAGE/);
  assert.match(bridge, /LINK_WALLET_ALREADY_LINKED_MESSAGE/);
  assert.match(helper, /export function injectedWalletClientType/);
  assert.match(helper, /isMetaMask === true\) return "metamask"/);
  // Sign-in methods unchanged: wallet never becomes a login method.
  assert.match(bridge, /loginMethods: \["email", "google", "passkey"\]/);
});

test("mobile link never hangs on Preparing: fresh pairing, fail-fast, clean retry", () => {
  const apps = readFileSync(new URL("../lib/wallet-apps.ts", import.meta.url), "utf8");
  // Link flow pairs fresh and never reads the chain over WalletConnect:
  // a stale session / closed MetaMask otherwise hangs with no popup.
  assert.match(bridge, /freshPairing: true, skipChainRead: true/);
  assert.match(apps, /options\?\.freshPairing && raw\.session/);
  assert.match(apps, /options\?\.skipChainRead/);
  // Init + pairing-URI fail fast (20s) instead of the 90s trap.
  assert.match(apps, /WalletConnect did not start\. Check your connection/);
  assert.match(apps, /WalletConnect did not start\. Tap Link \/ import existing wallet again/);
  assert.match(apps, /abortPairingAttempt/);
  // Failed/timed-out attempt drops the half-open pairing for retry.
  assert.match(apps, /export async function resetWalletConnectSession/);
  assert.match(bridge, /void resetWalletConnectSession\(\)/);
  // Already-linked wallet says so instead of erroring on re-link.
  assert.match(bridge, /alreadyLinked/);
});

test("account chip shows preferred name + wallets count, avatar never letters", () => {
  const avatar = readFileSync(new URL("../components/account/wallet-avatar.tsx", import.meta.url), "utf8");
  const navbar = readFileSync(new URL("../components/layout/navbar.tsx", import.meta.url), "utf8");
  assert.match(avatar, /usePreferredName/);
  assert.match(avatar, /walletsCount/);
  assert.match(avatar, /" wallets"/);
  assert.match(navbar, /walletsCount=\{accountWallets\.length\}/);
  const profile = readFileSync(new URL("../components/account/profile-info.tsx", import.meta.url), "utf8");
  assert.match(profile, /Preferred name/);
  assert.match(profile, /setPreferredName\(account!,/);
  assert.doesNotMatch(settings, /Preferred name|Save name/);
  // Avatar is mosaic cells or uploaded photo only — no letter overlay.
  assert.match(avatar, /mosaicCells\(seed\)/);
  assert.doesNotMatch(avatar, /slice\(0, 2\)|initials/);
});

test("collection category is platform dropdown only, never free text", () => {
  const launch = readFileSync(new URL("../app/launch/page.tsx", import.meta.url), "utf8");
  const studio = readFileSync(new URL("../components/creator/creator-studio.tsx", import.meta.url), "utf8");
  const cats = readFileSync(new URL("../lib/collection-categories.ts", import.meta.url), "utf8");
  assert.match(cats, /COLLECTION_CATEGORIES/);
  assert.match(launch, /COLLECTION_CATEGORIES/);
  assert.match(studio, /<select value=\{importCategory\}/);
  assert.match(studio, /allowedCollectionCategory\(importCategory\)/);
  assert.doesNotMatch(studio, /<input value=\{importCategory\}/);
});
