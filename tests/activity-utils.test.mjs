import assert from "node:assert/strict";
import { test } from "node:test";
import { countActivityByKind, filterActivity, mergeActivity } from "../lib/market/activity-utils.ts";

function event(overrides = {}) {
  return {
    id: "0xtx:0",
    kind: "list",
    itemId: "0xa:1",
    collectionName: "Alpha",
    tokenId: "1",
    priceEth: 1,
    from: "0x0000000000000000000000000000000000000001",
    to: null,
    at: 100,
    source: "chain",
    ...overrides,
  };
}

const events = [
  event({ id: "tx1:0", kind: "list", at: 100 }),
  event({ id: "tx2:0", kind: "sale", at: 300, to: "0x0000000000000000000000000000000000000002" }),
  event({ id: "tx3:0", kind: "update", at: null }),
  event({ id: "tx4:0", kind: "cancel", at: 200 }),
  event({ id: "tx5:0", kind: "list", at: 200 }),
];

test("filterActivity narrows by kind and leaves all unchanged", () => {
  assert.equal(filterActivity(events, "all"), events);
  assert.deepEqual(filterActivity(events, "list").map((e) => e.id), ["tx1:0", "tx5:0"]);
  assert.deepEqual(filterActivity(events, "sale").map((e) => e.id), ["tx2:0"]);
  assert.deepEqual(filterActivity(events, "mint"), []);
});

test("countActivityByKind counts every kind including zero", () => {
  assert.deepEqual(countActivityByKind(events), { list: 2, update: 1, sale: 1, cancel: 1, mint: 0, offer: 0 });
  assert.deepEqual(countActivityByKind([]), { list: 0, update: 0, sale: 0, cancel: 0, mint: 0, offer: 0 });
});

test("mergeActivity dedupes by id and orders newest first", () => {
  const merged = mergeActivity(events.slice(0, 2), events.slice(1));
  assert.deepEqual(merged.map((e) => e.id), ["tx2:0", "tx4:0", "tx5:0", "tx1:0", "tx3:0"]);
  assert.equal(merged.length, 5);
  const stable = mergeActivity(
    [event({ id: "b", at: 50 }), event({ id: "a", at: 50 })],
    [event({ id: "b", at: 50, priceEth: 9 }), event({ id: "c", at: 50 })],
  );
  assert.deepEqual(stable.map((e) => e.id), ["a", "b", "c"]);
  assert.equal(stable.find((e) => e.id === "b").priceEth, 1);
});
