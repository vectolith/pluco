import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { ARTWORK_BUCKET, MAX_ARTWORK_BYTES, artworkExtension, buildArtworkMetadata, validateArtworkFile } from "../lib/artwork.ts";
import { parsePublicTokenMetadata, resolvePublicTokenUrl } from "../lib/metadata-validation.ts";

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

test("manual Supabase setup is deprecated; migrations carry the final policies", () => {
  const manual = readFileSync(new URL("../supabase/pluco-artwork-storage.sql", import.meta.url), "utf8");
  const migration = readFileSync(new URL("../supabase/migrations/20261224000100_pluco_artwork_storage.sql", import.meta.url), "utf8");
  // The manual file must never again be an applyable copy of the
  // policies: it fell behind (no quota/moderation, broad public SELECT
  // that lets anon list the bucket). It points at the migrations and
  // raises if run.
  assert.match(manual, /DEPRECATED/);
  assert.match(manual, /raise exception/);
  assert.match(manual, /20261231000300_storage_listing_profiles_hardening\.sql/);
  assert.doesNotMatch(manual, /create policy/);
  // Final storage state: no broad public SELECT (public URLs still
  // resolve via the public bucket; listing stops), owner-folder
  // listing only, profiles limited to public columns.
  const hardening = readFileSync(
    new URL("../supabase/migrations/20261231000300_storage_listing_profiles_hardening.sql", import.meta.url),
    "utf8",
  );
  assert.match(hardening, /drop policy if exists "PLUCO artwork is public to read" on storage\.objects/);
  assert.doesNotMatch(hardening, /create policy "PLUCO artwork is public to read"/);
  assert.match(hardening, /create policy "PLUCO users read their own artwork"[\s\S]*?for select to authenticated/);
  assert.match(hardening, /grant select \(id, username, avatar_url\) on table public\.profiles/);
  assert.match(migration, /'application\/json'/);
  assert.match(migration, /to authenticated/);
  assert.match(migration, /\(select auth\.uid\(\)::text\)/);
  assert.match(migration, /public = excluded\.public/);
});


test("public token metadata requires a name and a publicly retrievable image URL", () => {
  assert.deepEqual(
    parsePublicTokenMetadata({
      name: "Night Study",
      description: "A study in contrast.",
      image: "https://storage.example/art.png",
      attributes: [],
    }),
    {
      name: "Night Study",
      description: "A study in contrast.",
      image: "https://storage.example/art.png",
      attributes: [],
    },
  );
  assert.throws(() => parsePublicTokenMetadata({ image: "https://storage.example/art.png" }), /non-empty name/);
  assert.throws(() => parsePublicTokenMetadata({ name: "Night Study", image: "data:image/png;base64,abc" }), /publicly accessible HTTPS or IPFS/);
  assert.throws(() => parsePublicTokenMetadata({ name: "Night Study", image: "http://storage.example/art.png" }), /publicly accessible HTTPS or IPFS/);
});

test("public token URI validation supports HTTPS and IPFS gateway resolution", () => {
  assert.equal(resolvePublicTokenUrl("https://storage.example/piece.json"), "https://storage.example/piece.json");
  assert.equal(resolvePublicTokenUrl("ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/piece.json"), "https://gateway.lighthouse.storage/ipfs/bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/piece.json");
  assert.equal(resolvePublicTokenUrl("ipfs://ipfs/bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/piece.json"), "https://gateway.lighthouse.storage/ipfs/bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/piece.json");
  assert.throws(() => resolvePublicTokenUrl("http://storage.example/piece.json"), /publicly accessible HTTPS/);
  assert.throws(() => resolvePublicTokenUrl("https://localhost/piece.json"), /publicly accessible HTTPS/);
});


test("public metadata verification fetches both the JSON document and its artwork", async () => {
  const originalFetch = globalThis.fetch;
  const requests = [];
  globalThis.fetch = async (url, options = {}) => {
    requests.push({ url: String(url), method: options.method ?? "GET" });
    if (String(url) === "https://storage.example/piece.json") {
      const response = new Response(JSON.stringify({
        name: "Night Study",
        description: "A study in contrast.",
        image: "https://storage.example/art.png",
        attributes: [],
      }), { status: 200, headers: { "content-type": "application/json" } });
      Object.defineProperty(response, "url", { value: String(url) });
      return response;
    }
    if (String(url) === "https://storage.example/art.png") {
      const response = new Response(new Uint8Array([1, 2, 3]), {
        status: 200,
        headers: { "content-type": "image/png" },
      });
      Object.defineProperty(response, "url", { value: String(url) });
      return response;
    }
    return new Response("not found", { status: 404 });
  };

  try {
    const metadata = await (await import("../lib/metadata-validation.ts")).verifyPublicTokenMetadata(
      "https://storage.example/piece.json",
    );
    assert.equal(metadata.name, "Night Study");
    assert.deepEqual(requests, [
      { url: "https://storage.example/piece.json", method: "GET" },
      { url: "https://storage.example/art.png", method: "GET" },
    ]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("storage pins to IPFS and verifies metadata before returning a mint URI", () => {
  const source = readFileSync(new URL("../lib/artwork-storage.ts", import.meta.url), "utf8");
  assert.match(source, /await verifyPublicTokenMetadata\(metadataUri\)/);
  assert.doesNotMatch(source, /getPublicUrl|storage\.upload/);
  assert.ok(source.indexOf("await verifyPublicTokenMetadata(metadataUri)") < source.indexOf("return metadataUri"));
});


test("mint receipt verification proves the minted token, recipient and stored metadata URI", async () => {
  const { Interface } = await import("ethers");
  const { verifyMintReceipt } = await import("../lib/mint-receipt.ts");
  const artifact = JSON.parse(readFileSync(new URL("../public/contracts/VectolithOriginals.json", import.meta.url), "utf8"));
  const contractInterface = new Interface(artifact.abi);
  const contract = "0x1111111111111111111111111111111111111111";
  const recipient = "0x2222222222222222222222222222222222222222";
  const metadataUri = "https://storage.example/piece.json";
  const tokenId = 17n;
  const mintLog = contractInterface.encodeEventLog(contractInterface.getEvent("ArtMinted"), [recipient, tokenId, metadataUri]);
  const transferLog = contractInterface.encodeEventLog(contractInterface.getEvent("Transfer"), [
    "0x0000000000000000000000000000000000000000",
    recipient,
    tokenId,
  ]);
  const receipt = {
    status: "0x1",
    logs: [
      { address: contract, topics: transferLog.topics, data: transferLog.data },
      { address: contract, topics: mintLog.topics, data: mintLog.data },
    ],
  };
  const provider = {
    async request({ method }) {
      if (method !== "eth_call") throw new Error("Unexpected RPC method");
      const callIndex = this.calls++;
      return callIndex === 0
        ? contractInterface.encodeFunctionResult("ownerOf", [recipient])
        : contractInterface.encodeFunctionResult("tokenURI", [metadataUri]);
    },
    calls: 0,
  };

  assert.equal(await verifyMintReceipt({
    receipt,
    contractInterface,
    contract,
    recipient,
    metadataUri,
    provider,
  }), tokenId.toString());
});

test("mint receipt verification rejects wrong recipients, missing mint events and failed receipts", async () => {
  const { Interface } = await import("ethers");
  const { verifyMintReceipt } = await import("../lib/mint-receipt.ts");
  const artifact = JSON.parse(readFileSync(new URL("../public/contracts/VectolithOriginals.json", import.meta.url), "utf8"));
  const contractInterface = new Interface(artifact.abi);
  const contract = "0x1111111111111111111111111111111111111111";
  const recipient = "0x2222222222222222222222222222222222222222";
  const metadataUri = "https://storage.example/piece.json";
  const other = "0x3333333333333333333333333333333333333333";
  const mintLog = contractInterface.encodeEventLog(contractInterface.getEvent("ArtMinted"), [other, 17n, metadataUri]);
  const transferLog = contractInterface.encodeEventLog(contractInterface.getEvent("Transfer"), [
    "0x0000000000000000000000000000000000000000", other, 17n,
  ]);
  const receipt = {
    status: "0x1",
    logs: [
      { address: contract, topics: mintLog.topics, data: mintLog.data },
      { address: contract, topics: transferLog.topics, data: transferLog.data },
    ],
  };
  const provider = { async request() { throw new Error("Should not query ownership for an invalid receipt"); } };

  await assert.rejects(verifyMintReceipt({
    receipt, contractInterface, contract, recipient, metadataUri, provider,
  }), /does not prove that the expected artwork token was minted/);
  await assert.rejects(verifyMintReceipt({
    receipt: { ...receipt, status: "0x0" }, contractInterface, contract, recipient, metadataUri, provider,
  }), /transaction did not succeed/);
  await assert.rejects(verifyMintReceipt({
    receipt: { status: "0x1", logs: [] }, contractInterface, contract, recipient, metadataUri, provider,
  }), /does not contain the expected PLUCO artwork mint event/);
});

test("traits parse from Type: Value lines, deduped and bounded", async () => {
  const { parseTraits } = await import("../lib/artwork.ts");
  assert.deepEqual(
    parseTraits("Background: Obsidian\nFinish: Matte\nbackground: Duplicate\nno colon line\nEmpty:"),
    [
      { trait_type: "Background", value: "Obsidian" },
      { trait_type: "Finish", value: "Matte" },
    ]
  );
  assert.deepEqual(parseTraits(""), []);
});

test("collection profile builder validates links and keeps images", async () => {
  const { buildCollectionProfile } = await import("../lib/artwork.ts");
  assert.deepEqual(
    buildCollectionProfile({
      name: " Alpha ",
      description: " Desc ",
      coverImage: "https://example.com/logo.png",
      twitter: "@alpha",
      website: "https://example.com",
    }),
    {
      name: "Alpha",
      description: "Desc",
      image: "https://example.com/logo.png",
      external_link: "https://example.com/",
      coverImage: "https://example.com/logo.png",
      website: "https://example.com/",
      twitter: "alpha",
    }
  );
  assert.throws(() => buildCollectionProfile({ name: "A", website: "http://example.com" }), /https/);
  assert.throws(() => buildCollectionProfile({ name: "A", twitter: "not a handle!" }), /X handle/);
  assert.throws(() => buildCollectionProfile({ name: " " }), /collection name/);
});

test("collection profile emits standard contractURI fields with 1:1 artwork", async () => {
  const { buildCollectionProfile, collectionPageUrl } = await import("../lib/artwork.ts");
  const profile = buildCollectionProfile({
    name: "Alpha",
    description: "Desc",
    coverImage: "https://example.com/square.png",
    bannerImage: "https://example.com/banner.png",
    externalLink: collectionPageUrl("0x0000000000000000000000000000000000000001"),
  });
  assert.equal(profile.image, "https://example.com/square.png");
  assert.equal(profile.banner_image, "https://example.com/banner.png");
  assert.equal(
    profile.external_link,
    "https://pluco.vectolith.workers.dev/collections/0x0000000000000000000000000000000000000001/"
  );
  // Backwards-compatible aliases stay in sync.
  assert.equal(profile.coverImage, profile.image);
  assert.equal(profile.bannerImage, profile.banner_image);
  assert.throws(
    () => buildCollectionProfile({ name: "A", externalLink: "http://example.com" }),
    /https/
  );
});

test("square crop rect center-crops any aspect to 1:1", async () => {
  const { squareCropRect, isSquareDimensions } = await import("../lib/artwork.ts");
  assert.deepEqual(squareCropRect(1600, 900), { x: 350, y: 0, size: 900 });
  assert.deepEqual(squareCropRect(900, 1600), { x: 0, y: 350, size: 900 });
  assert.deepEqual(squareCropRect(1000, 1000), { x: 0, y: 0, size: 1000 });
  assert.equal(isSquareDimensions(1000, 1000), true);
  assert.equal(isSquareDimensions(1000, 999), false);
});

test("token metadata carries standard external_url when known", async () => {
  const { buildArtworkMetadata, collectionPageUrl } = await import("../lib/artwork.ts");
  const withUrl = buildArtworkMetadata(
    "Piece",
    "Desc",
    "https://example.com/piece.png",
    [],
    collectionPageUrl("0x0000000000000000000000000000000000000001")
  );
  assert.equal(
    withUrl.external_url,
    "https://pluco.vectolith.workers.dev/collections/0x0000000000000000000000000000000000000001/"
  );
  const without = buildArtworkMetadata("Piece", "Desc", "https://example.com/piece.png");
  assert.equal("external_url" in without, false);
});
