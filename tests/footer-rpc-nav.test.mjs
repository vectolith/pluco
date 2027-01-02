import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isTransientRpcError, withRpcRetry } from "../lib/rpc-retry.ts";
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("footer marketing/public only, never app/profile/wallet", () => {
  const site = read("components/layout/site-footer.tsx");
  for (const prefix of ["/app", "/profile", "/wallet", "/connect", "/studio", "/claims", "/watchlist"]) {
    assert.ok(site.includes('"' + prefix + '"'), prefix);
  }
  assert.match(site, /return null/);
});

test("Base RPC: extra fallback + retry backoff only on transient errors", async () => {
  assert.match(read("lib/rpc.ts"), /base\.meowrpc\.com/);
  assert.equal(isTransientRpcError(new Error("request limit reached -32011")), true);
  assert.equal(isTransientRpcError(new Error("execution reverted")), false);
  let calls = 0; const delays = [];
  const value = await withRpcRetry(async () => {
    calls += 1;
    if (calls < 3) throw new Error("429 rate limit");
    return "ok";
  }, { sleep: async (ms) => { delays.push(ms); } });
  assert.equal(value, "ok");
  assert.equal(calls, 3);
  assert.ok(delays[1] > delays[0], "backoff grows");
  let reverts = 0;
  await assert.rejects(withRpcRetry(async () => { reverts += 1; throw new Error("execution reverted"); }, { sleep: async () => {} }));
  assert.equal(reverts, 1, "reverts never retry");
  // Ownership/activity/price reads go through retry; block times dedupe.
  assert.match(read("components/market/ownership-history.tsx"), /withRpcRetry\(\(\) => provider\.getLogs/);
  assert.match(read("components/market/ownership-history.tsx"), /blockTimeCache/);
  assert.match(read("lib/market/activity.ts"), /withRpcRetry\(\(\) => provider\.getLogs/);
  assert.match(read("lib/eth-price.ts"), /withRpcRetry/);
});

test("created collection/piece auto-navigates to its page", () => {
  const launch = read("app/launch/page.tsx");
  assert.equal((launch.match(/router\.push\("\/collections\/" \+ record\.address \+ "\/"\)/g) || []).length, 2);
  const mint = read("app/mint/page.tsx");
  assert.equal((mint.match(/router\.push\("\/items\/" \+ encodeURIComponent\(contract\.toLowerCase\(\) \+ ":" \+ tokenId\) \+ "\/"\)/g) || []).length, 2);
});
