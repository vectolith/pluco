import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { ARTWORK_BUCKET, MAX_ARTWORK_BYTES, artworkExtension, buildArtworkMetadata, validateArtworkFile } from "../lib/artwork.ts";

test("artwork upload accepts supported image formats within the size limit", () => {
  for (const [type, extension] of [["image/jpeg", "jpg"], ["image/png", "png"], ["image/webp", "webp"], ["image/gif", "gif"]]) {
    assert.equal(validateArtworkFile({ type, size: 1024 }), null);
    assert.equal(artworkExtension(type), extension);
  }
  assert.equal(ARTWORK_BUCKET, "pluco-artwork");
  assert.equal(MAX_ARTWORK_BYTES, 10 * 1024 * 1024);
});

test("artwork upload rejects empty, unsupported and oversized files", () => {
  assert.match(validateArtworkFile({ type: "image/png", size: 0 }), /empty/);
  assert.match(validateArtworkFile({ type: "image/svg+xml", size: 100 }), /PNG, JPEG, WebP or GIF/);
  assert.match(validateArtworkFile({ type: "image/png", size: MAX_ARTWORK_BYTES + 1 }), /10 MB/);
  assert.equal(artworkExtension("image/svg+xml"), null);
});

test("metadata JSON is normalized and includes OpenSea-compatible core fields", () => {
  assert.deepEqual(
    buildArtworkMetadata("  Night Study  ", "  A study in contrast.  ", "https://storage.example/art.png"),
    {
      name: "Night Study",
      description: "A study in contrast.",
      image: "https://storage.example/art.png",
      attributes: [],
    },
  );
});

test("metadata builder rejects missing titles, excessive fields and non-public image URLs", () => {
  assert.throws(() => buildArtworkMetadata(" ", "", "https://storage.example/art.png"), /title/);
  assert.throws(() => buildArtworkMetadata("x".repeat(101), "", "https://storage.example/art.png"), /100 characters/);
  assert.throws(() => buildArtworkMetadata("Title", "x".repeat(1001), "https://storage.example/art.png"), /1,000 characters/);
  assert.throws(() => buildArtworkMetadata("Title", "", "data:image/png;base64,abc"), /URL is invalid/);
});

test("manual Supabase setup and versioned migration stay aligned and allow metadata JSON", () => {
  const manual = readFileSync(new URL("../supabase/pluco-artwork-storage.sql", import.meta.url), "utf8");
  const migration = readFileSync(new URL("../supabase/migrations/20261224000100_pluco_artwork_storage.sql", import.meta.url), "utf8");
  const statementStart = "insert into storage.buckets";
  assert.equal(
    manual.slice(manual.indexOf(statementStart)).trim(),
    migration.slice(migration.indexOf(statementStart)).trim(),
  );
  assert.match(migration, /'application\/json'/);
  assert.match(migration, /to authenticated/);
  assert.match(migration, /\(select auth\.uid\(\)::text\)/);
  assert.match(migration, /public = excluded\.public/);
});
