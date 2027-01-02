import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  MAX_DATA_IMAGE_CHARS,
  MAX_PUBLIC_URL_CHARS,
  METADATA_FETCH_PER_HOST_CONCURRENCY,
  fetchPublicJson,
  ipfsPath,
  parsePublicHttpsUrl,
  safeImageUri,
} from "../lib/market/uri.ts";
import {
  SHARED_CLIENT_KEY,
  createKeyedConcurrencyCap,
  createRateLimiter,
} from "../lib/server-guard.ts";
import {
  CHAIN_CONFIG_SERVER_TTL_MS,
  chainConfigCacheFresh,
  chainConfigUrl,
  loadChainConfig,
} from "../lib/chain-config.ts";
import {
  collectionIndexable,
  collectionRegistryState,
} from "../lib/market/structure-core.ts";

const read = (f) => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
const MIGRATION = "supabase/migrations/20261231000300_storage_listing_profiles_hardening.sql";

// --- 1. Storage listing + profiles migration (NOT applied) -----------------

test("migration drops broad public storage SELECT, keeps owner listing", () => {
  const sql = read(MIGRATION);
  assert.match(sql, /STATUS: NOT APPLIED/);
  assert.match(sql, /drop policy if exists "PLUCO artwork is public to read" on storage\.objects/);
  assert.doesNotMatch(sql, /create policy "PLUCO artwork is public to read"/);
  assert.doesNotMatch(sql, /on storage\.objects for select to public/);
  // Owner-folder listing for the client quota check, authenticated only.
  assert.match(
    sql,
    /create policy "PLUCO users read their own artwork"\non storage\.objects for select to authenticated\nusing \(\n  bucket_id = 'pluco-artwork'\n  and \(storage\.foldername\(name\)\)\[1\] = \(select auth\.uid\(\)::text\)\n\)/
  );
});

test("migration limits profiles to public columns with safe constraints", () => {
  const sql = read(MIGRATION);
  assert.match(sql, /revoke all on table public\.profiles from anon, authenticated, public/);
  assert.match(sql, /grant select \(id, username, avatar_url\) on table public\.profiles\n  to anon, authenticated/);
  assert.match(sql, /grant insert \(id, username, avatar_url\)/);
  assert.match(sql, /grant update \(username, avatar_url\)/);
  assert.doesNotMatch(sql, /grant (select|insert|update)[^;]*updated_at/);
  assert.doesNotMatch(sql, /grant delete/);
  // Idempotent + never fails on legacy rows.
  assert.match(sql, /create table if not exists public\.profiles/);
  assert.match(sql, /profiles_username_shape[\s\S]*?not valid/);
  assert.match(sql, /profiles_avatar_url_shape[\s\S]*?not valid/);
  assert.match(sql, /if not exists \(\n    select 1 from pg_constraint/);
});

test("manual storage SQL is deprecated and cannot re-open listing", () => {
  const manual = read("supabase/pluco-artwork-storage.sql");
  assert.match(manual, /DEPRECATED/);
  assert.match(manual, /raise exception/);
  assert.match(manual, /20261231000300_storage_listing_profiles_hardening\.sql/);
  assert.match(manual, /20261231000200_upload_update_quota_moderation\.sql/);
  assert.doesNotMatch(manual, /create policy/);
});

test("uploads are IPFS-pinned, never hosted with cache-control URLs", () => {
  const s = read("lib/artwork-storage.ts");
  assert.doesNotMatch(s, /getPublicUrl|storage\.upload|cacheControl/);
  assert.match(s, /pinFileToIpfs/);
});

// --- 2. Item/collection indexability ---------------------------------------

test("only registered+active is indexable; unknown is not", () => {
  assert.equal(collectionIndexable(collectionRegistryState({ registered: true, active: true })), true);
  assert.equal(collectionIndexable(collectionRegistryState({ registered: true, active: false })), false);
  assert.equal(collectionIndexable(collectionRegistryState({ registered: false, active: null })), false);
  assert.equal(collectionIndexable(collectionRegistryState({ registered: null, active: null })), false);
});

test("item page noindexes unless registered+active, state propagated", () => {
  const catalog = read("lib/market/catalog.ts");
  assert.match(catalog, /collectionRegistered: boolean \| null/);
  assert.match(catalog, /collectionActive: boolean \| null/);
  assert.match(catalog, /registeredResult\.error \|\| !registeredResult\.configured/);
  const page = read("app/items/[id]/page.tsx");
  assert.match(page, /function itemIndexable\(item: LoadedItem \| null\)/);
  assert.match(page, /registered: item\.collectionRegistered/);
  assert.match(page, /active: item\.collectionActive/);
  assert.match(page, /\.\.\.\(itemIndexable\(item\) \? \{\} : \{ robots: \{ index: false, follow: true \} \}\)/);
  assert.doesNotMatch(page, /\.\.\.\(item \? \{\} : \{ robots/);
});

test("collection page noindexes unknown registry state", () => {
  const page = read("app/collections/[address]/page.tsx");
  assert.match(page, /\.\.\.\(indexable \? \{\} : \{ robots: \{ index: false, follow: true \} \}\)/);
  assert.doesNotMatch(page, /registryState === "unknown" \? \{\}/);
});

// --- 3. Sitemap registry read bound ----------------------------------------

test("sitemap reads only enough registry rows for its 500 cap", () => {
  const sitemap = read("app/sitemap.ts");
  assert.match(sitemap, /readAllRegistry\(48, MAX_COLLECTION_URLS\)/);
  const onchain = read("lib/onchain.ts");
  assert.match(onchain, /export async function readAllRegistry\(\n  pageSize = 48,\n  limit\?: number\n\)/);
  assert.match(onchain, /safeLimit === undefined && totalRaw > 10000n/);
  assert.match(onchain, /Math\.min\(Number\(totalRaw\), safeLimit\)/);
});

// --- 4. Chain config server TTL + same-origin ------------------------------

test("chain config cache: server TTL 60s, client session-long", () => {
  assert.equal(CHAIN_CONFIG_SERVER_TTL_MS, 60_000);
  assert.equal(chainConfigCacheFresh(1_000, 1_000 + 59_999, true), true);
  assert.equal(chainConfigCacheFresh(1_000, 1_000 + 60_000, true), false);
  assert.equal(chainConfigCacheFresh(1_000, 1_000 + 86_400_000, false), true);
  assert.equal(chainConfigCacheFresh(0, 1_000, false), false);
});

test("chain config URL: same-origin when configured, canonical otherwise", () => {
  const saved = process.env.PLUCO_SITE_ORIGIN;
  try {
    delete process.env.PLUCO_SITE_ORIGIN;
    assert.equal(chainConfigUrl("", false), "/config.json");
    assert.equal(chainConfigUrl("", true), "https://pluco.vectolith.workers.dev/config.json");
    process.env.PLUCO_SITE_ORIGIN = "https://preview.example.workers.dev/some/path";
    assert.equal(chainConfigUrl("", true), "https://preview.example.workers.dev/config.json");
    process.env.PLUCO_SITE_ORIGIN = "http://localhost:8787";
    assert.equal(chainConfigUrl("", true), "http://localhost:8787/config.json");
    // http non-local, credentialed and malformed origins are ignored.
    process.env.PLUCO_SITE_ORIGIN = "http://evil.example";
    assert.equal(chainConfigUrl("", true), "https://pluco.vectolith.workers.dev/config.json");
    process.env.PLUCO_SITE_ORIGIN = "https://user:pass@evil.example";
    assert.equal(chainConfigUrl("", true), "https://pluco.vectolith.workers.dev/config.json");
    process.env.PLUCO_SITE_ORIGIN = "not a url";
    assert.equal(chainConfigUrl("", true), "https://pluco.vectolith.workers.dev/config.json");
  } finally {
    if (saved === undefined) delete process.env.PLUCO_SITE_ORIGIN;
    else process.env.PLUCO_SITE_ORIGIN = saved;
  }
});

test("loadChainConfig fetches the configured same origin and caches", async () => {
  const savedOrigin = process.env.PLUCO_SITE_ORIGIN;
  const originalFetch = globalThis.fetch;
  const urls = [];
  process.env.PLUCO_SITE_ORIGIN = "https://preview.example.workers.dev";
  globalThis.fetch = async (url) => {
    urls.push(String(url));
    return { ok: true, status: 200, json: async () => ({ privyAppId: "preview-app" }) };
  };
  try {
    const config = await loadChainConfig();
    assert.equal(config.privyAppId, "preview-app");
    assert.deepEqual(urls, ["https://preview.example.workers.dev/config.json"]);
    await loadChainConfig();
    assert.equal(urls.length, 1, "fresh server cache is reused inside the TTL");
  } finally {
    globalThis.fetch = originalFetch;
    if (savedOrigin === undefined) delete process.env.PLUCO_SITE_ORIGIN;
    else process.env.PLUCO_SITE_ORIGIN = savedOrigin;
  }
});

// --- 5. Rate limiter eviction ----------------------------------------------

test("rate limiter never evicts active buckets; overflow shares aggregate", () => {
  let now = 0;
  const limiter = createRateLimiter({
    capacity: 2, sharedCapacity: 5, refillPerSecond: 1, maxKeys: 3, now: () => now,
  });
  assert.equal(limiter.consume("a").allowed, true);
  assert.equal(limiter.consume("a").allowed, true);
  assert.equal(limiter.consume("a").allowed, false);
  assert.equal(limiter.consume("b").allowed, true);
  // Map is full (shared pinned + a + b) and a/b are still drained:
  // new keys must not evict them or grow the map.
  assert.equal(limiter.consume("c").remaining, 4, "c consumes from shared");
  assert.equal(limiter.consume("d").remaining, 3, "d consumes from shared");
  assert.equal(limiter.size(), 3);
  assert.equal(limiter.consume("a").allowed, false, "a was not reset by churn");
  // After everything refills, a fully-refilled bucket may be evicted
  // to make room for a real per-client bucket again.
  now += 10_000;
  assert.equal(limiter.consume("e").remaining, 1, "e gets its own bucket");
  assert.equal(limiter.size(), 3);
});

test("shared bucket is pinned: churn cannot reset the aggregate limit", () => {
  const limiter = createRateLimiter({
    capacity: 1, sharedCapacity: 3, refillPerSecond: 0.001, maxKeys: 2, now: () => 0,
  });
  assert.equal(limiter.consume(SHARED_CLIENT_KEY).remaining, 2);
  assert.equal(limiter.consume("a").allowed, true);
  // Overflow keys drain the shared bucket; it is never evicted.
  assert.equal(limiter.consume("b").remaining, 1);
  assert.equal(limiter.consume("c").remaining, 0);
  assert.equal(limiter.consume("d").allowed, false);
  assert.equal(limiter.consume(SHARED_CLIENT_KEY).allowed, false);
  assert.equal(limiter.size(), 2);
  assert.throws(() => limiter.consume("x", -1), /Invalid rate limiter cost/);
  assert.throws(() => limiter.consume("x", 0), /Invalid rate limiter cost/);
});

// --- 6. URL / data-image length caps ---------------------------------------

test("public https URL length is capped at 2048", () => {
  assert.equal(MAX_PUBLIC_URL_CHARS, 2048);
  const base = "https://cdn.example/";
  const exact = base + "a".repeat(2048 - base.length);
  assert.equal(exact.length, 2048);
  assert.ok(parsePublicHttpsUrl(exact));
  assert.equal(parsePublicHttpsUrl(exact + "a"), null);
  assert.equal(parsePublicHttpsUrl("https://cdn.example/" + "a".repeat(5000)), null);
  assert.ok(parsePublicHttpsUrl("https://cdn.example/a.png"));
});

test("data-image and ipfs URIs are length-capped", () => {
  const prefix = "data:image/png;base64,";
  const exact = prefix + "A".repeat(MAX_DATA_IMAGE_CHARS - prefix.length);
  assert.equal(safeImageUri(exact), exact);
  assert.equal(safeImageUri(exact + "A"), "");
  assert.equal(safeImageUri("data:image/png;base64,iVBOR"), "data:image/png;base64,iVBOR");
  const cid = "Qm" + "1".repeat(44);
  assert.ok(ipfsPath("ipfs://" + cid + "/a.png"));
  assert.equal(ipfsPath("ipfs://" + cid + "/" + "a".repeat(3000)), null);
  assert.equal(safeImageUri("ipfs://" + cid + "/" + "a".repeat(3000)), "");
});

// --- 7. Metadata per-host concurrency --------------------------------------

test("keyed cap bounds one key without blocking other keys", async () => {
  const cap = createKeyedConcurrencyCap(1, 8, 4);
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  const order = [];
  const first = cap.run("host-a", async () => { await gate; order.push("a1"); });
  const second = cap.run("host-a", async () => { order.push("a2"); });
  const other = cap.run("host-b", async () => { order.push("b1"); });
  await other;
  assert.deepEqual(order, ["b1"], "host-b is not blocked by host-a");
  release();
  await Promise.all([first, second]);
  assert.deepEqual(order, ["b1", "a1", "a2"]);
  assert.equal(cap.keys(), 0, "drained key state is dropped");
});

test("metadata fetches to one host are concurrency-capped per host", async () => {
  assert.equal(METADATA_FETCH_PER_HOST_CONCURRENCY, 4);
  const originalFetch = globalThis.fetch;
  let active = 0;
  let maxActive = 0;
  globalThis.fetch = async () => {
    active += 1;
    maxActive = Math.max(maxActive, active);
    await new Promise((resolve) => setTimeout(resolve, 25));
    active -= 1;
    return new Response(JSON.stringify({ ok: true }), {
      headers: { "content-type": "application/json" },
    });
  };
  try {
    const rows = await Promise.all(
      Array.from({ length: 8 }, (_, i) =>
        fetchPublicJson("https://one-host.example/meta/" + i + ".json"))
    );
    assert.ok(rows.every((row) => row && row.ok === true));
    assert.ok(maxActive <= METADATA_FETCH_PER_HOST_CONCURRENCY, "max " + maxActive);
    assert.ok(maxActive >= 2, "fetches still run in parallel, max " + maxActive);
  } finally {
    globalThis.fetch = originalFetch;
  }
  // fetchPublicText goes through the same caps, not around them.
  const uri = read("lib/market/uri.ts");
  assert.match(uri, /export async function fetchPublicText[\s\S]*?runMetadataFetch\(url, signal/);
  assert.match(uri, /metadataHostCap\.run\(host, runGlobal, signal\)/);
});
