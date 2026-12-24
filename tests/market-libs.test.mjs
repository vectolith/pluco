import assert from "node:assert/strict";
import { test } from "node:test";
import { activeFilterCount, applyFilters, defaultFilters, matchesFilters, priceExtent, statusLabel, toggle, toggleTrait, traitFacets } from "../lib/market/filters.ts";
import { rarityScores, traitShare, withRarity } from "../lib/market/rarity.ts";
import { compact, ethLabel, formatEth, percent, shortAddress, sweepTotal, timeAgo } from "../lib/market/format.ts";
import { IPFS_GATEWAY, resolveUri, safeImageUri } from "../lib/market/uri.ts";

function item(overrides = {}) {
  return {
    id: "a:1",
    collectionKey: "a",
    collectionName: "Alpha",
    category: "Art",
    tokenId: 1,
    name: "Alpha #1",
    image: null,
    priceEth: 1,
    priceWei: "1000000000000000000",
    listingId: 1,
    seller: "0x0000000000000000000000000000000000000001",
    traits: [],
    rarityRank: null,
    listedAt: null,
    source: "chain",
    ...overrides,
  };
}

const sample = [
  item({ id: "a:1", tokenId: 1, name: "Alpha #1", priceEth: 2, rarityRank: 2, listedAt: 100, traits: [{ type: "Eyes", value: "Laser" }, { type: "Hat", value: "Cap" }] }),
  item({ id: "a:2", tokenId: 2, name: "Alpha #2", priceEth: 0.5, rarityRank: 1, listedAt: 300, traits: [{ type: "Eyes", value: "Laser" }, { type: "Hat", value: "None" }] }),
  item({ id: "b:3", collectionKey: "b", collectionName: "Beta", category: "Photo", tokenId: 3, name: "Beta #3", priceEth: null, priceWei: null, listingId: null, rarityRank: null, listedAt: null }),
  item({ id: "a:4", tokenId: 4, name: "Alpha #4", priceEth: 1, rarityRank: 3, listedAt: 200, traits: [{ type: "Eyes", value: "Closed" }] }),
];

test("filter toggles are immutable and drop empty trait buckets", () => {
  const list = ["x", "y"];
  assert.deepEqual(toggle(list, "z"), ["x", "y", "z"]);
  assert.deepEqual(toggle(list, "x"), ["y"]);
  assert.deepEqual(list, ["x", "y"]);

  const base = defaultFilters();
  const withOne = toggleTrait(base, "Eyes", "Laser");
  assert.deepEqual(withOne.traits, { Eyes: ["Laser"] });
  assert.deepEqual(base.traits, {});
  const withTwo = toggleTrait(withOne, "Eyes", "Closed");
  assert.deepEqual(withTwo.traits.Eyes, ["Laser", "Closed"]);
  const removed = toggleTrait(withTwo, "Eyes", "Laser");
  assert.deepEqual(removed.traits.Eyes, ["Closed"]);
  assert.deepEqual(toggleTrait(removed, "Eyes", "Closed").traits, {});
});

test("active filter count tallies every dimension and ignores blank queries", () => {
  const filters = defaultFilters();
  assert.equal(activeFilterCount(filters), 0);
  assert.equal(activeFilterCount({ ...filters, query: "   " }), 0);
  assert.equal(activeFilterCount({ ...filters, status: "buy-now" }), 1);
  assert.equal(activeFilterCount({ ...filters, query: "laser", minPrice: 1, maxPrice: 5, categories: ["Art"], collections: ["a"], traits: { Eyes: ["Laser", "Closed"] } }), 7);
});

test("item matching covers query, status, category, collection, price range and traits", () => {
  const base = defaultFilters();
  assert.equal(matchesFilters(sample[0], { ...base, query: "laser" }), false);
  assert.equal(matchesFilters(sample[0], { ...base, query: "alpha #1" }), true);
  assert.equal(matchesFilters(sample[1], { ...base, query: "ALPHA" }), true);
  assert.equal(matchesFilters(sample[2], { ...base, status: "buy-now" }), false);
  assert.equal(matchesFilters(sample[2], { ...base, status: "unlisted" }), true);
  assert.equal(matchesFilters(sample[0], { ...base, status: "unlisted" }), false);
  assert.equal(matchesFilters(sample[0], { ...base, categories: ["Photo"] }), false);
  assert.equal(matchesFilters(sample[2], { ...base, categories: ["Photo"] }), true);
  assert.equal(matchesFilters(sample[0], { ...base, collections: ["b"] }), false);
  assert.equal(matchesFilters(sample[2], { ...base, collections: ["b"] }), true);
  assert.equal(matchesFilters(sample[2], { ...base, minPrice: 0 }), false);
  assert.equal(matchesFilters(sample[1], { ...base, minPrice: 0.5, maxPrice: 0.5 }), true);
  assert.equal(matchesFilters(sample[0], { ...base, maxPrice: 1 }), false);
  assert.equal(matchesFilters(sample[0], { ...base, traits: { Eyes: ["Closed"] } }), false);
  assert.equal(matchesFilters(sample[0], { ...base, traits: { Eyes: ["Laser"] } }), true);
  assert.equal(matchesFilters(sample[1], { ...base, traits: { Eyes: ["Laser"], Hat: ["Cap"] } }), false);
  assert.equal(matchesFilters(sample[2], { ...base, traits: { Eyes: ["Laser"] } }), false);
});

test("sorting puts unlisted items last and never treats a missing price as free", () => {
  const base = defaultFilters();
  const asc = applyFilters(sample, { ...base, sort: "price-asc" }).map((row) => row.id);
  assert.deepEqual(asc, ["a:2", "a:4", "a:1", "b:3"]);
  const desc = applyFilters(sample, { ...base, sort: "price-desc" }).map((row) => row.id);
  assert.deepEqual(desc, ["a:1", "a:4", "a:2", "b:3"]);
  const recent = applyFilters(sample, { ...base, sort: "recent" }).map((row) => row.id);
  assert.deepEqual(recent, ["a:2", "a:4", "a:1", "b:3"]);
  const token = applyFilters(sample, { ...base, sort: "token-asc" }).map((row) => row.id);
  assert.deepEqual(token, ["a:1", "a:2", "b:3", "a:4"]);
  const rarity = applyFilters(sample, { ...base, sort: "rarity" }).map((row) => row.id);
  assert.deepEqual(rarity, ["a:2", "a:1", "a:4", "b:3"]);
  assert.equal(applyFilters(sample, { ...base, sort: "price-asc" }).length, sample.length);
});

test("trait facets list trait types alphabetically with counts and a per-type limit", () => {
  const facets = traitFacets(sample);
  assert.deepEqual(facets.map((facet) => facet.type), ["Eyes", "Hat"]);
  assert.deepEqual(facets[0].values, [
    { value: "Laser", count: 2 },
    { value: "Closed", count: 1 },
  ]);
  assert.deepEqual(facets[1].values.map((value) => value.value).sort(), ["Cap", "None"]);
  assert.equal(traitFacets(sample, 1)[0].values.length, 1);
  assert.deepEqual(traitFacets([]), []);
});

test("price extent ignores unlisted items and is null when nothing is listed", () => {
  assert.deepEqual(priceExtent(sample), { min: 0.5, max: 2 });
  assert.equal(priceExtent([sample[2]]), null);
  assert.equal(priceExtent([]), null);
});

test("status labels and default filters stay stable", () => {
  assert.equal(statusLabel("all"), "All items");
  assert.equal(statusLabel("buy-now"), "Buy now");
  assert.equal(statusLabel("unlisted"), "Not listed");
  const filters = defaultFilters();
  assert.deepEqual(filters.traits, {});
  filters.traits.Eyes = ["Laser"];
  assert.deepEqual(defaultFilters().traits, {});
});

test("rarity scores favour rare traits and skip items without traits", () => {
  const items = [
    item({ id: "a:1", traits: [{ type: "Eyes", value: "Laser" }, { type: "Hat", value: "Cap" }] }),
    item({ id: "a:2", traits: [{ type: "Eyes", value: "Laser" }, { type: "Hat", value: "None" }] }),
    item({ id: "a:3", traits: [{ type: "Eyes", value: "Laser" }, { type: "Hat", value: "None" }] }),
    item({ id: "a:4", traits: [] }),
  ];
  const scores = rarityScores(items);
  assert.equal(scores.has("a:4"), false);
  assert.ok(scores.get("a:1") > scores.get("a:2"));
  assert.equal(scores.get("a:2"), scores.get("a:3"));

  const ranked = withRarity(items);
  const rank = Object.fromEntries(ranked.map((row) => [row.id, row.rarityRank]));
  assert.equal(rank["a:1"], 1);
  assert.equal(rank["a:4"], null);
  assert.deepEqual([rank["a:2"], rank["a:3"]].sort(), [2, 3]);
  assert.equal(items[0].rarityRank, null);
});

test("trait share is a percentage of items holding the trait, null on an empty set", () => {
  assert.equal(traitShare([], { type: "Eyes", value: "Laser" }), null);
  assert.equal(traitShare(sample, { type: "Eyes", value: "Laser" }), 50);
  assert.equal(traitShare(sample, { type: "Eyes", value: "Missing" }), 0);
  assert.equal(traitShare(sample, { type: "Hat", value: "Cap" }), 25);
});

test("ETH formatters handle null, zero, tiny and large values", () => {
  assert.equal(formatEth(null), "—");
  assert.equal(formatEth(undefined), "—");
  assert.equal(formatEth(Number.NaN), "—");
  assert.equal(formatEth(Infinity), "—");
  assert.equal(formatEth(0), "0");
  assert.equal(formatEth(1.23456789, 4), "1.2346");
  assert.equal(formatEth(0.0001), "0.0001");
  assert.equal(formatEth(0.00005), "5.00e-5");
  assert.equal(formatEth(0.00001), "1.00e-5");
  assert.equal(formatEth(1234.56), "1,235");
  assert.equal(ethLabel(1.5), "1.5 ETH");
  assert.equal(ethLabel(null), "—");
});

test("compact numbers, percentages, addresses and sweep totals format predictably", () => {
  assert.equal(compact(null), "—");
  assert.equal(compact(999), "999");
  assert.equal(compact(1000), "1K");
  assert.equal(compact(15400), "15.4K");
  assert.equal(percent(12.345), "+12.3%");
  assert.equal(percent(-3), "-3.0%");
  assert.equal(percent(null), "—");
  assert.equal(shortAddress("0x1234567890abcdef1234567890abcdef12345678"), "0x1234…5678");
  assert.equal(shortAddress(null), "—");
  assert.equal(shortAddress("0xabc"), "0xabc");
  assert.equal(sweepTotal([0.1, 0.2, 0.3]), 0.6000000000000001);
  assert.equal(sweepTotal([]), 0);
  assert.equal(timeAgo(null), "—");
  const now = Math.floor(Date.now() / 1000);
  assert.match(timeAgo(now), /^\ds ago$/);
  assert.match(timeAgo(now - 120), /^2m ago$/);
  assert.match(timeAgo(now - 7200), /^2h ago$/);
  assert.match(timeAgo(now - 172800), /^2d ago$/);
  assert.match(timeAgo(now - 5_000_000), /^1mo ago$/);
});

test("metadata URIs resolve only for http(s), ipfs and inline JSON", () => {
  assert.equal(resolveUri(""), "");
  assert.equal(resolveUri("ipfs://QmHash"), IPFS_GATEWAY + "QmHash");
  assert.equal(resolveUri("ipfs://ipfs/QmHash"), IPFS_GATEWAY + "QmHash");
  assert.equal(resolveUri("https://example.com/meta.json"), "https://example.com/meta.json");
  assert.equal(resolveUri("http://example.com/meta.json"), "http://example.com/meta.json");
  assert.equal(resolveUri("data:application/json,{\"name\":\"x\"}"), "data:application/json,{\"name\":\"x\"}");
  assert.equal(resolveUri("data:application/json;base64,e30="), "data:application/json;base64,e30=");
  for (const value of ["javascript:alert(1)", "data:text/html,<script></script>", "ftp://example.com/x", "data:application/jsonp,x", "file:///etc/passwd", "ipfs:QmHash"]) {
    assert.equal(resolveUri(value), "", value);
  }
});

test("image URIs pass only safe http(s), ipfs and inline image data schemes", () => {
  assert.equal(safeImageUri("ipfs://QmImage.png"), IPFS_GATEWAY + "QmImage.png");
  assert.equal(safeImageUri("https://cdn.example/a.png"), "https://cdn.example/a.png");
  assert.equal(safeImageUri("data:image/png;base64,iVBOR"), "data:image/png;base64,iVBOR");
  assert.equal(safeImageUri("data:image/svg+xml;base64,PHN2Zz4="), "data:image/svg+xml;base64,PHN2Zz4=");
  for (const value of ["", "javascript:alert(1)", "data:text/html,<b>x</b>", "data:application/json,{}", "file:///etc/passwd", "data:image/gif", "vbscript:msgbox"]) {
    assert.equal(safeImageUri(value), "", value);
  }
});
