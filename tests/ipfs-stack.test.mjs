import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const route = readFileSync(new URL("../app/api/ipfs-pin/route.ts", import.meta.url), "utf8");

test("IPFS stack: largest free first, secret-gated, failover, dual-pin", () => {
  const order = ["MINPIN_TOKEN", "APILLON_API_KEY", "PINATA_JWT", "FILEBASE_IPFS_TOKEN", "OCTOPIN_API_KEY"]
    .map((s) => route.indexOf("env." + s));
  assert.ok(order.every((i) => i >= 0), "all provider secrets present");
  assert.deepEqual([...order].sort((a, b) => a - b), order, "chain order MinPin>Apillon>Pinata>Filebase>Octopin");
  assert.match(route, /pinning\.minpin\.me\/api\/v0\/add/);
  assert.match(route, /api\.apillon\.io\/storage\//);
  assert.match(route, /directSync: true/);
  assert.match(route, /api\.pinata\.cloud\/pinning\/pinFileToIPFS/);
  assert.match(route, /api\.pinata\.cloud\/pinning\/pinJSONToIPFS/);
  assert.match(route, /rpc\.filebase\.io\/api\/v0\/add/);
  assert.match(route, /upload\.octopin\.app\/api\/upload/);
  // Failover loop + honest all-failed + no-secret 503, never hosted.
  assert.match(route, /for \(const provider of chain\)/);
  assert.match(route, /failures\.push\(provider\.name/);
  assert.match(route, /every configured provider/);
  assert.match(route, /\}, 503\)/);
  assert.doesNotMatch(route, /getPublicUrl|supabase\.co\/storage/);
  // Dual-pin by CID on MinPin + provider reported.
  assert.match(route, /pinning\.minpin\.me\/api\/v0\/pin\/add\?arg=/);
  assert.match(route, /provider: provider\.name, dualPinned/);
  assert.match(route, /uri: "ipfs:\/\/" \+ cid/);
  // Auth + caps preserved.
  assert.match(route, /auth\/v1\/user/);
  assert.match(route, /MAX_FILE_BYTES = 25 \* 1024 \* 1024/);
});
