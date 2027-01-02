import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  coinbaseAppChainIds,
  metamaskConnectChainIds,
  metamaskSupportedNetworks,
  walletConnectNamespaces,
} from "../lib/wallet-apps.ts";
import { EVM_CHAIN_IDS } from "../lib/chains.ts";
import {
  dexScreenerAddressFor,
  parseCoinGeckoSimplePrices,
  parseDexScreenerChainPrices,
  portfolioTotal,
  priceKey,
} from "../lib/wallet/prices.ts";
import {
  addCustomToken,
  parseCustomTokens,
  removeCustomToken,
} from "../lib/wallet/custom-tokens.ts";
import {
  parseBitcoinHistory,
  parseLifiStatus,
  parseWalletActivity,
  pendingCrossChain,
} from "../lib/wallet/activity.ts";
import {
  bip21Uri,
  decimalToWeiScientific,
  eip681Uri,
  isEnsName,
  maxAmountString,
  tokenAmountUsd,
  usdToTokenAmount,
} from "../lib/wallet/send-helpers.ts";
import {
  hasLinkedKind,
  linkErrorMessage,
  summarizeLinkedAccounts,
} from "../lib/wallet/linked-accounts.ts";
import {
  approvalScanTokens,
  formatAllowance,
  knownSpendersFor,
} from "../lib/wallet/approvals.ts";

const ADDR = "0x" + "a".repeat(40);
const ADDR2 = "0x" + "b".repeat(40);
const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");

// P0-2: external wallet chain scope is every supported chain.
test("external wallet apps are asked for every supported EVM chain", () => {
  assert.deepEqual(coinbaseAppChainIds(), [...EVM_CHAIN_IDS]);
  assert.equal(coinbaseAppChainIds()[0], 8453);
  const networks = metamaskSupportedNetworks();
  assert.equal(Object.keys(networks).length, EVM_CHAIN_IDS.length);
  for (const id of EVM_CHAIN_IDS) {
    assert.match(networks["0x" + id.toString(16)], /^https:\/\//);
  }
  assert.deepEqual(
    metamaskConnectChainIds(),
    EVM_CHAIN_IDS.map((id) => "0x" + id.toString(16)),
  );
  const wc = walletConnectNamespaces();
  assert.deepEqual(wc.namespaces.eip155.chains, ["eip155:8453"]);
  assert.equal(wc.optionalNamespaces.eip155.chains.length, EVM_CHAIN_IDS.length - 1);
  assert.ok(!wc.optionalNamespaces.eip155.chains.includes("eip155:8453"));
  for (const id of EVM_CHAIN_IDS) {
    assert.match(wc.optionalNamespaces.eip155.rpcMap["eip155:" + id], /^https:\/\//);
  }
  assert.ok(wc.optionalNamespaces.eip155.methods.includes("wallet_switchEthereumChain"));
});

// P0-1: BTC + linked state gated to the embedded session in the provider.
test("bitcoin and linked-account state are gated to the embedded session", () => {
  const provider = read("components/account/wallet-provider.tsx");
  assert.match(provider, /syncPrivyGatedState/);
  assert.match(provider, /activeRdns === "privy"/);
  assert.match(provider, /bitcoinAddress: selected\?\.rdns === "privy" \? bitcoinAddress : null/);
  assert.match(provider, /linkedAccounts: selected\?\.rdns === "privy" \? linkedAccounts : \[\]/);
  // Selecting any session (external included) re-derives/clears gated state.
  assert.match(provider, /syncPrivyGatedState\(wallet\.rdns\)/);
  // Privy controls reporting must not surface BTC under an external wallet.
  assert.match(provider, /syncPrivyGatedState\(selectedRef\.current\?\.rdns \?\? null\)/);
});

// P0-3: portfolio pricing parsers + honest total.
test("price parsers only report prices a source actually returned", () => {
  assert.deepEqual(
    parseCoinGeckoSimplePrices({ bitcoin: { usd: 90000 }, ethereum: { usd: "3000" }, bad: { usd: 0 }, nope: {} }),
    { bitcoin: 90000, ethereum: 3000 },
  );
  const dex = parseDexScreenerChainPrices([
    { chainId: "base", baseToken: { address: ADDR }, priceUsd: "2", liquidity: { usd: 100 } },
    { chainId: "base", baseToken: { address: ADDR }, priceUsd: "3", liquidity: { usd: 5000 } },
    { chainId: "ethereum", baseToken: { address: ADDR2 }, priceUsd: "9", liquidity: { usd: 9999 } },
    { chainId: "base", baseToken: { address: "not-an-address" }, priceUsd: "1" },
    { chainId: "base", baseToken: { address: ADDR2 }, priceUsd: "0" },
  ], "base");
  assert.deepEqual(dex, { [ADDR]: 3 });
  assert.equal(parseDexScreenerChainPrices(null, "base").x, undefined);
});

test("native assets price through wrapped native, BTC never through DexScreener", () => {
  const zero = "0x0000000000000000000000000000000000000000";
  assert.equal(
    dexScreenerAddressFor(8453, zero)?.toLowerCase(),
    "0x4200000000000000000000000000000000000006",
  );
  // Celo native is itself an ERC-20.
  assert.equal(
    dexScreenerAddressFor(42220, "0x471EcE3750Da237f93B8E339c536989b8978a438")?.toLowerCase(),
    "0x471ece3750da237f93b8e339c536989b8978a438",
  );
  assert.equal(dexScreenerAddressFor(20000000000001, "bitcoin"), null);
  assert.equal(priceKey(8453, ADDR.toUpperCase()), "8453:" + ADDR);
});

test("portfolio total is honest about loading, failed and unpriced rows", () => {
  const complete = portfolioTotal([
    { raw: 2n * 10n ** 18n, decimals: 18, priceUsd: 3000 },
    { raw: 0n, decimals: 6, priceUsd: null },
    { raw: 50000000n, decimals: 8, priceUsd: 90000 },
  ]);
  assert.equal(complete.complete, true);
  assert.equal(complete.knownUsd, 6000 + 45000);
  const incomplete = portfolioTotal([
    { raw: 10n ** 18n, decimals: 18, priceUsd: 3000 },
    { raw: null, decimals: 18, priceUsd: 3000 },
    { raw: 5n, decimals: 0, priceUsd: null },
    { raw: null, decimals: 8, priceUsd: 90000, loading: true },
  ]);
  assert.equal(incomplete.complete, false);
  assert.equal(incomplete.unpricedCount, 3);
  assert.equal(incomplete.knownUsd, 3000);
  assert.equal(portfolioTotal([]).hasPriced, false);
});

test("custom tokens are chain-aware, validated in shape and capped", () => {
  const parsed = parseCustomTokens([
    { chainId: 8453, address: ADDR, symbol: "XYZ", name: "Xyz", decimals: 18 },
    { chainId: 1, address: ADDR, symbol: "XYZ", name: "Xyz", decimals: 18 },
    { chainId: 8453, address: ADDR, symbol: "DUP", name: "Dup", decimals: 18 },
    { chainId: 999999, address: ADDR2, symbol: "BAD", name: "Bad", decimals: 18 },
    { chainId: 8453, address: "0x" + "0".repeat(40), symbol: "ZERO", name: "Zero", decimals: 18 },
    { chainId: 8453, address: ADDR2, symbol: "", name: "No symbol", decimals: 18 },
    { chainId: 8453, address: ADDR2, symbol: "DEC", name: "Bad decimals", decimals: 99 },
  ]);
  assert.equal(parsed.length, 2);
  const added = addCustomToken(parsed, { chainId: 137, address: ADDR2, symbol: "POLX", name: "Polx", decimals: 6 });
  assert.equal(added.length, 3);
  assert.equal(addCustomToken(added, added[0]), added);
  assert.equal(removeCustomToken(added, 137, ADDR2).length, 2);
});

// P0-4: linked accounts summary + unlink rules.
test("linked accounts summarize email/google/passkey/wallets with unlink rules", () => {
  const rows = summarizeLinkedAccounts([
    { type: "email", address: "user@example.com" },
    { type: "google_oauth", subject: "sub-1", email: "user@gmail.com" },
    { type: "passkey", credentialId: "cred-1", authenticatorName: "iCloud Keychain" },
    { type: "wallet", address: ADDR, chainType: "ethereum", walletClientType: "privy" },
    { type: "wallet", address: "bc1qexample", chainType: "bitcoin-segwit", walletClientType: "privy" },
    { type: "wallet", address: ADDR2, chainType: "ethereum", walletClientType: "metamask" },
    { type: "phone", number: "+10000000000" },
  ]);
  assert.equal(rows.length, 6);
  assert.equal(hasLinkedKind(rows, "passkey"), true);
  const embedded = rows.filter((row) => row.embedded);
  assert.equal(embedded.length, 2);
  assert.ok(embedded.every((row) => !row.canUnlink && /account wallet itself/.test(row.unlinkBlockedReason)));
  assert.ok(rows.filter((row) => !row.embedded).every((row) => row.canUnlink));
  // Sole sign-in method cannot be unlinked.
  const sole = summarizeLinkedAccounts([
    { type: "email", address: "only@example.com" },
    { type: "wallet", address: ADDR, chainType: "ethereum", walletClientType: "privy" },
  ]);
  assert.equal(sole.find((row) => row.kind === "email").canUnlink, false);
  assert.match(sole.find((row) => row.kind === "email").unlinkBlockedReason, /Link another/);
  assert.deepEqual(summarizeLinkedAccounts(null), []);
});

test("link errors are plain-language for cancel/disabled/already-linked", () => {
  assert.match(linkErrorMessage("exited_auth_flow", "Linking that account"), /cancelled/);
  assert.match(linkErrorMessage(new Error("login method not enabled"), "Linking"), /not enabled for this app/);
  assert.match(linkErrorMessage(new Error("already linked"), "Linking"), /already linked/);
});

// P1-5: activity store parsing, LI.FI status, BTC history.
test("activity rows parse defensively and pending cross-chain is identified", () => {
  const rows = parseWalletActivity([
    { id: "1", kind: "swap", status: "pending", label: "Swap ETH to USDC", chainId: 8453, toChainId: 42161, txHash: "0xabc", at: 2000 },
    { id: "2", kind: "send", status: "confirmed", label: "Send", chainId: 8453, txHash: "0xdef", at: 3000 },
    { id: "3", kind: "nope", status: "pending", label: "Bad", chainId: 1, txHash: "0x1", at: 1 },
    { id: "4", kind: "swap", status: "pending", label: "Same chain", chainId: 8453, toChainId: 8453, txHash: "0x2", at: 1000 },
  ]);
  assert.equal(rows.length, 3);
  assert.equal(rows[0].id, "2");
  assert.deepEqual(pendingCrossChain(rows).map((row) => row.id), ["1"]);
});

test("LI.FI status states stay distinct; only DONE settles", () => {
  assert.equal(parseLifiStatus({ status: "DONE", receiving: { txHash: "0x1" } }).settled, true);
  assert.equal(parseLifiStatus({ status: "DONE" }).receivingTxHash, null);
  assert.equal(parseLifiStatus({ status: "FAILED", substatus: "REFUNDED" }).failed, true);
  for (const status of ["PENDING", "NOT_FOUND", "INVALID", "UNKNOWN"]) {
    const parsed = parseLifiStatus({ status });
    assert.equal(parsed.settled, false);
    assert.equal(parsed.failed, false);
  }
  assert.equal(parseLifiStatus(null).status, "UNKNOWN");
});

test("bitcoin history parses net sats, confirmation and fee", () => {
  const address = "bc1qexampleaddress";
  const txs = parseBitcoinHistory([
    {
      txid: "a".repeat(64),
      fee: 141,
      status: { confirmed: true, block_time: 1700000000 },
      vin: [{ prevout: { scriptpubkey_address: address, value: 100000 } }],
      vout: [
        { scriptpubkey_address: "bc1qother", value: 60000 },
        { scriptpubkey_address: address, value: 39859 },
      ],
    },
    {
      txid: "b".repeat(64),
      status: { confirmed: false },
      vin: [{ prevout: { scriptpubkey_address: "bc1qother", value: 5000 } }],
      vout: [{ scriptpubkey_address: address, value: 5000 }],
    },
    { txid: "not-a-txid" },
  ], address);
  assert.equal(txs.length, 2);
  assert.equal(txs[0].netSats, -60141n);
  assert.equal(txs[0].confirmed, true);
  assert.equal(txs[0].feeSats, 141n);
  assert.equal(txs[1].netSats, 5000n);
  assert.equal(txs[1].confirmed, false);
});

// P1-6: approvals scope.
test("known spenders are LI.FI contracts everywhere plus marketplace on Base", () => {
  const base = knownSpendersFor(8453, { marketplace: ADDR, legacyMarketplace: ADDR2 });
  assert.equal(base.length, 5);
  assert.ok(base.some((row) => row.label === "PLUCO marketplace"));
  const arbitrum = knownSpendersFor(42161, { marketplace: ADDR });
  assert.equal(arbitrum.length, 3);
  assert.ok(!arbitrum.some((row) => /marketplace/i.test(row.label)));
  assert.deepEqual(knownSpendersFor(999999), []);
  const tokens = approvalScanTokens(8453, [
    { chainId: 8453, address: ADDR, symbol: "XYZ", name: "Xyz", decimals: 18 },
    { chainId: 1, address: ADDR2, symbol: "ETHX", name: "Ethx", decimals: 18 },
  ]);
  assert.ok(tokens.some((row) => row.symbol === "XYZ"));
  assert.ok(!tokens.some((row) => row.symbol === "ETHX"));
  assert.ok(!tokens.some((row) => row.address === "0x" + "0".repeat(40)));
  assert.equal(formatAllowance((1n << 256n) - 1n, 18, "ETH"), "Unlimited ETH");
  assert.equal(formatAllowance(1500000n, 6, "USDC"), "1.5 USDC");
});

// P1-8: ENS detection, payment URIs, USD conversion, max.
test("ENS names, EIP-681/BIP21 URIs and amount helpers are exact", () => {
  assert.equal(isEnsName("vitalik.eth"), true);
  assert.equal(isEnsName("sub.name.eth"), true);
  assert.equal(isEnsName(ADDR), false);
  assert.equal(isEnsName("not a name"), false);
  assert.equal(isEnsName("localhost"), false);
  assert.equal(decimalToWeiScientific("0.1"), "1e17");
  assert.equal(decimalToWeiScientific("1"), "1e18");
  assert.equal(decimalToWeiScientific("0.000001"), "1e12");
  assert.equal(eip681Uri({ chainId: 8453, address: ADDR }), "ethereum:" + ADDR + "@8453");
  assert.equal(
    eip681Uri({ chainId: 8453, address: ADDR, amount: "0.1" }),
    "ethereum:" + ADDR + "@8453?value=1e17",
  );
  assert.match(
    eip681Uri({ chainId: 8453, address: ADDR, tokenAddress: ADDR2, rawAmount: "1000000" }),
    /\/transfer\?address=.*uint256=1000000/,
  );
  assert.equal(bip21Uri("bc1qexample", "0.001"), "bitcoin:bc1qexample?amount=0.001");
  assert.equal(bip21Uri("bc1qexample", "bad"), "bitcoin:bc1qexample");
  assert.equal(usdToTokenAmount("300", 3000, 18), "0.1");
  assert.equal(usdToTokenAmount("300", null, 18), null);
  assert.equal(usdToTokenAmount("0", 3000, 18), null);
  assert.equal(tokenAmountUsd("0.5", 3000), 1500);
  assert.equal(tokenAmountUsd("0.5", null), null);
  assert.equal(maxAmountString(1500000n, 6), "1.5");
  assert.equal(maxAmountString(100n, 6, 100n), "0");
  assert.equal(maxAmountString(123456789n, 8), "1.23456789");
});

// Source-level guarantees: honest copy, sections, dead code, preserved rules.
test("wallet surfaces carry the Lane B sections and honest fund copy", () => {
  const page = read("app/app/wallet/page.tsx");
  for (const label of ["NFT holdings", "Wallet activity", "Approvals", "Import a token"]) {
    assert.match(page, new RegExp(label));
  }
  assert.match(page, /NFTs are not included/);
  assert.match(page, /refreshAll/);
  assert.match(page, /no built-in buy feature/);
  assert.doesNotMatch(page, /Buy feature inside your wallet app/);
  // Legacy panel hidden for signed-in users, recovery link instead.
  assert.match(page, /Open legacy wallet recovery/);
  const hub = read("components/account/wallet-hub.tsx");
  assert.doesNotMatch(hub, /use the Buy feature inside your wallet app/);
  assert.match(hub, /nativeSymbol/);
  const connect = read("app/connect/page.tsx");
  assert.match(connect, /AccountSettings/);
  // Account settings single entry: renders only on /connect, linked only from drawer.
  assert.doesNotMatch(page, /AccountSettings|Account settings/);
  assert.doesNotMatch(connect, /use the Buy feature inside your wallet app/);
  const buttons = read("components/account/wallet-buttons.tsx");
  assert.match(buttons, /MetaMaskIcon/);
  assert.match(read("components/ui/brand-icons.tsx"), /metamask-fox\.svg/);
});

test("dead embeddedProvider/readPortfolio exports are gone, recovery page ungated", () => {
  assert.doesNotMatch(read("lib/wallet/embedded-provider.ts"), /export const embeddedProvider/);
  assert.doesNotMatch(read("lib/wallet/portfolio.ts"), /export async function readPortfolio/);
  const recovery = read("app/wallet/page.tsx");
  assert.match(recovery, /WalletPanel/);
  assert.doesNotMatch(recovery, /useWallet|account \?/);
});

test("preserved rules: fee discreet, Reown retired, wallet types kept", () => {
  const marketing = read("components/marketing/live-listings.tsx");
  assert.doesNotMatch(marketing, /2\.5%/);
  assert.match(read("app/legal/page.tsx"), /2\.5%/);
  const all = [
    read("components/account/wallet-buttons.tsx"),
    read("lib/wallet-apps.ts"),
    read("components/account/privy-bridge.tsx"),
  ].join("\n");
  assert.doesNotMatch(all, /reown|appkit/i);
  for (const label of ["Wallet sign-in with email", "Wallet sign-in with Google", "Coinbase Wallet", "MetaMask", "WalletConnect"]) {
    assert.match(all, new RegExp(label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }
});
