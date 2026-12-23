import assert from "node:assert/strict";
import { test } from "node:test";
import { isTokenId, parseEth } from "../lib/chain-config.ts";
import { accountList, announcedWallet, connectInjected, readChainId, subscribeInjected, switchToBase } from "../lib/injected-wallet.ts";
import { validateAuthority } from "../lib/auth-config.ts";
import { currentHostedSession, requestHostedSession } from "../lib/hosted-session.ts";
import { addOffer, asMarketOffer, bestOffer, loadOffers, MAX_LOCAL_OFFERS, offersBy, offersForItem, parseOffers } from "../lib/market/offers.ts";

test("account authentication rejects unsafe or unconfigured identity authorities", () => {
  assert.equal(validateAuthority("https://accounts.example/realms/pluco"), "https://accounts.example/realms/pluco");
  assert.equal(validateAuthority("http://localhost:8080/realms/pluco"), "http://localhost:8080/realms/pluco");
  for (const value of [undefined, "http://localhost.example/realms/pluco", "http://accounts.example", "https://user:pass@example.com", "https://example.com/?issuer=other", "https://example.com/#fragment"]) {
    assert.throws(() => validateAuthority(value));
  }
});

test("ETH prices are exact and invalid values cannot become a free mint", () => {
  assert.equal(parseEth("0.005"), 5_000_000_000_000_000n);
  assert.equal(parseEth(".000000000000000001"), 1n);
  assert.equal(parseEth("0"), 0n);
  for (const value of ["", ".", "-1", "1e2", "0.0000000000000000001", "x", "2".repeat(80)]) {
    assert.throws(() => parseEth(value));
  }
});

test("token IDs accept uint256 values including zero, and reject invalid values", () => {
  assert.equal(isTokenId("0"), true);
  assert.equal(isTokenId("123"), true);
  assert.equal(isTokenId(((1n << 256n) - 1n).toString()), true);
  for (const value of ["", "-1", "1.5", "1e2", (1n << 256n).toString()]) {
    assert.equal(isTokenId(value), false);
  }
});

test("wallet announcements and account lists require valid provider data", () => {
  const provider = { request: async () => null };
  assert.deepEqual(announcedWallet({ info: { uuid: "id", name: "Wallet", rdns: "wallet.example" }, provider }),
    { id: "id", name: "Wallet", rdns: "wallet.example", provider });
  assert.equal(announcedWallet({ info: { uuid: "id", name: "Wallet", rdns: "wallet.example" }, provider: {} }), null);
  assert.deepEqual(accountList(["0x" + "a".repeat(40)]), ["0x" + "a".repeat(40)]);
  assert.throws(() => accountList(["not-an-address"]));
});

test("wallet connection requests permission while restoration never prompts", async () => {
  const calls = [];
  const account = "0x" + "a".repeat(40);
  const provider = { request: async ({ method }) => {
    calls.push(method);
    return method === "eth_chainId" ? "0x2105" : [account];
  } };
  assert.deepEqual(await connectInjected(provider), { account, chainId: 8453 });
  assert.deepEqual(await connectInjected(provider, true), { account, chainId: 8453 });
  assert.deepEqual(calls, ["eth_requestAccounts", "eth_chainId", "eth_accounts", "eth_chainId"]);
  const empty = { request: async () => [] };
  assert.equal(await connectInjected(empty, true), null);
  await assert.rejects(connectInjected(empty), /did not provide an account/);
});

test("wallet event listeners are removed when the session ends", () => {
  const listeners = new Map();
  const provider = {
    request: async () => null,
    on: (event, listener) => listeners.set(event, listener),
    removeListener: (event, listener) => {
      assert.equal(listeners.get(event), listener);
      listeners.delete(event);
    },
  };
  const events = [];
  const stop = subscribeInjected(provider, {
    accounts: (value) => events.push(["accounts", value]),
    chain: (value) => events.push(["chain", value]),
    disconnect: () => events.push(["disconnect"]),
  });
  listeners.get("accountsChanged")(["account"]);
  listeners.get("chainChanged")("0x2105");
  listeners.get("disconnect")();
  assert.deepEqual(events, [["accounts", ["account"]], ["chain", "0x2105"], ["disconnect"]]);
  stop();
  assert.equal(listeners.size, 0);
});

test("hosted wallet modal connects and removes listeners", async () => {
  const provider = { request: async () => null };
  const address = "0x" + "b".repeat(40);
  let account = {};
  let onAccount;
  let onOpen;
  let removed = 0;
  const app = {
    getAccount: () => account,
    getProvider: () => provider,
    subscribeAccount: (listener) => { onAccount = listener; return () => { removed++; }; },
    subscribeOpen: (listener) => { onOpen = listener; return () => { removed++; }; },
    open: async () => { onOpen(true); },
  };
  assert.equal(currentHostedSession(app), null);
  const request = requestHostedSession(app);
  account = { isConnected: true, address };
  onAccount();
  assert.deepEqual(await request, { address, provider });
  assert.equal(removed, 2);
});

test("closing the hosted wallet modal rejects and cleans up", async () => {
  let onOpen;
  let removed = 0;
  const app = {
    getAccount: () => ({}),
    getProvider: () => undefined,
    subscribeAccount: () => () => { removed++; },
    subscribeOpen: (listener) => { onOpen = listener; return () => { removed++; }; },
    open: async () => { onOpen(true); },
  };
  const request = requestHostedSession(app);
  onOpen(false);
  await assert.rejects(request, (error) => error.code === 4001);
  assert.equal(removed, 2);
});

test("a session restored during subscription does not open a second modal", async () => {
  const provider = { request: async () => null };
  const address = "0x" + "c".repeat(40);
  let account = {};
  let opened = false;
  let removed = 0;
  const app = {
    getAccount: () => account,
    getProvider: () => provider,
    subscribeAccount: (listener) => {
      account = { isConnected: true, address };
      listener();
      return () => { removed++; };
    },
    subscribeOpen: () => () => { removed++; },
    open: async () => { opened = true; },
  };
  assert.deepEqual(await requestHostedSession(app), { address, provider });
  assert.equal(opened, false);
  assert.equal(removed, 2);
});

test("hosted modal open errors are surfaced and listeners are removed", async () => {
  let removed = 0;
  const app = {
    getAccount: () => ({}),
    getProvider: () => undefined,
    subscribeAccount: () => () => { removed++; },
    subscribeOpen: () => () => { removed++; },
    open: () => { throw new Error("Modal unavailable"); },
  };
  await assert.rejects(requestHostedSession(app), /Modal unavailable/);
  assert.equal(removed, 2);
});

test("switching to Base adds an unknown chain and verifies the actual network", async () => {
  const calls = [];
  let chain = "0x1";
  let switches = 0;
  const provider = { request: async ({ method, params }) => {
    calls.push([method, params]);
    if (method === "eth_chainId") return chain;
    if (method === "wallet_switchEthereumChain") {
      if (switches++ === 0) throw Object.assign(new Error("Unknown chain"), { code: 4902 });
      chain = "0x2105";
    }
    return null;
  } };
  await switchToBase(provider);
  assert.deepEqual(calls.map(([method]) => method), [
    "eth_chainId", "wallet_switchEthereumChain", "wallet_addEthereumChain",
    "wallet_switchEthereumChain", "eth_chainId",
  ]);
  assert.equal(await readChainId(provider), 8453);
});

test("a rejected or ineffective network switch never reports success", async () => {
  const rejected = { request: async ({ method }) => {
    if (method === "eth_chainId") return "0x1";
    throw Object.assign(new Error("Rejected"), { code: 4001 });
  } };
  await assert.rejects(switchToBase(rejected), /Rejected/);
  const ineffective = { request: async ({ method }) => method === "eth_chainId" ? "0x1" : null };
  await assert.rejects(switchToBase(ineffective), /did not switch/);
  await assert.rejects(readChainId({ request: async () => "not a chain" }), /invalid network/);
});

test("local offers reject malformed rows and survive storage failures", () => {
  assert.deepEqual(parseOffers(null), []);
  assert.deepEqual(parseOffers("not json"), []);
  assert.deepEqual(parseOffers(JSON.stringify({ itemId: "a:1" })), []);
  const rows = parseOffers(JSON.stringify([
    { id: "ok", itemId: "a:1", collectionKey: "a", collectionName: "A", tokenId: 1, priceEth: 0.5, from: "0xa", at: 5 },
    { id: "bad-price", itemId: "a:1", collectionKey: "a", collectionName: "A", priceEth: 0, from: "0xa" },
    { id: "bad-from", itemId: "a:1", collectionKey: "a", collectionName: "A", priceEth: 1, from: "" },
    { id: "no-key", itemId: "a:1", collectionKey: "", collectionName: "A", priceEth: 1, from: "0xa" },
  ]));
  assert.deepEqual(rows.map((row) => row.id), ["ok"]);
  const broken = { getItem: () => { throw new Error("denied"); }, setItem: () => { throw new Error("denied"); } };
  assert.deepEqual(loadOffers(broken), []);
  assert.deepEqual(loadOffers(null), []);
  assert.equal(addOffer(broken, { collectionKey: "a", collectionName: "A", priceEth: 1, from: "0xa" })?.length, 1);
});

test("a wallet's offer replaces its earlier offer on the same item or collection", () => {
  const store = new Map();
  const storage = { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) };
  assert.equal(addOffer(storage, { collectionKey: "", collectionName: "A", priceEth: 1, from: "0xa" }), null);
  assert.equal(addOffer(storage, { collectionKey: "a", collectionName: "A", priceEth: -1, from: "0xa" }), null);
  assert.equal(addOffer(storage, { collectionKey: "a", collectionName: "A", priceEth: 1, from: " " }), null);
  addOffer(storage, { collectionKey: "a", collectionName: "A", itemId: "a:1", tokenId: 1, priceEth: 1.23456, from: "0xAbC", at: 10 });
  addOffer(storage, { collectionKey: "a", collectionName: "A", itemId: "a:1", tokenId: 1, priceEth: 2, from: "0xaBc", at: 11 });
  addOffer(storage, { collectionKey: "a", collectionName: "A", itemId: "a:1", tokenId: 1, priceEth: 3, from: "0xdef", at: 12 });
  addOffer(storage, { collectionKey: "a", collectionName: "A", priceEth: 0.25, from: "0xabc", at: 13 });
  const saved = loadOffers(storage);
  assert.equal(saved.length, 3);
  assert.equal(saved.find((offer) => offer.from === "0xdef").priceEth, 3);
  assert.equal(saved.find((offer) => offer.from === "0xAbC" && offer.itemId === "a:1").priceEth, 2);
  assert.equal(saved.find((offer) => offer.from === "0xabc" && offer.itemId === "").priceEth, 0.25);
  assert.equal(saved.find((offer) => offer.from === "0xabc" && offer.itemId === "").tokenId, null);
});

test("item and collection offers are read per item, best offer and per wallet", () => {
  const store = new Map();
  const storage = { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) };
  addOffer(storage, { collectionKey: "a", collectionName: "A", itemId: "a:1", tokenId: 1, priceEth: 0.4, from: "0xA", at: 1 });
  addOffer(storage, { collectionKey: "a", collectionName: "A", priceEth: 0.9, from: "0xB", at: 2 });
  addOffer(storage, { collectionKey: "b", collectionName: "B", priceEth: 9, from: "0xC", at: 3 });
  const offers = loadOffers(storage);
  const forItem = offersForItem(offers, "a:1", "a");
  assert.equal(forItem.length, 2);
  assert.equal(bestOffer(forItem).priceEth, 0.9);
  assert.equal(bestOffer([]), null);
  assert.deepEqual(offersBy(offers, "0xa").map((offer) => offer.priceEth), [0.4]);
  assert.deepEqual(offersBy(offers, "0xmissing"), []);
  assert.equal(asMarketOffer(forItem[0]).source, "local");
});

test("the local offer book is capped to the most recent offers", () => {
  const store = new Map();
  const storage = { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) };
  let last;
  for (let i = 0; i < MAX_LOCAL_OFFERS + 5; i += 1) {
    last = addOffer(storage, { collectionKey: "a", collectionName: "A", itemId: "a:" + i, tokenId: i, priceEth: 1, from: "0xabc", at: i });
  }
  assert.equal(last.length, MAX_LOCAL_OFFERS);
  assert.equal(loadOffers(storage).length, MAX_LOCAL_OFFERS);
  assert.equal(loadOffers(storage)[0].itemId, "a:5");
});
