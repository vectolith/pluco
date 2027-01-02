import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildArtworkMetadata, buildCollectionProfile } from "../lib/artwork.ts";
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const CID = "bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi";

test("every upload path pins to IPFS, no hosted metadata address", () => {
  const storage = read("lib/artwork-storage.ts");
  assert.doesNotMatch(storage, /getPublicUrl|storage\.upload/);
  assert.match(storage, /pinFileToIpfs\(supabase, file\)/);
  assert.match(storage, /pinJsonToIpfs\(supabase, metadata/);
  assert.match(storage, /pinJsonToIpfs\(supabase, profile/);
  // Republishing a hosted image pins it instead of keeping it hosted.
  assert.match(storage, /ensureIpfsUri\(supabase, input\.coverImage\)/);
  assert.match(storage, /ensureIpfsUri\(supabase, input\.bannerImage\)/);

  const route = read("app/api/ipfs-pin/route.ts");
  assert.match(route, /PINATA_JWT/);
  assert.match(route, /pinFileToIPFS/);
  assert.match(route, /pinJSONToIPFS/);
  assert.match(route, /auth\/v1\/user/);
  assert.match(route, /status: 503|\}, 503\)/);
  assert.match(route, /uri: "ipfs:\/\/" \+ cid/);

  const client = read("lib/ipfs-upload.ts");
  assert.match(client, /isResolvableIpfs\(body\.uri\)/);
  assert.doesNotMatch(client, /supabase\.co\/storage/);
});

test("metadata builders accept ipfs:// images; mint requires ipfs://", () => {
  assert.equal(buildArtworkMetadata("Piece", "", "ipfs://" + CID).image, "ipfs://" + CID);
  const profile = buildCollectionProfile({ name: "C", coverImage: "ipfs://" + CID, bannerImage: "ipfs://" + CID });
  assert.equal(profile.image, "ipfs://" + CID);
  assert.equal(profile.banner_image, "ipfs://" + CID);
  const mint = read("app/mint/page.tsx");
  assert.equal((mint.match(/isResolvableIpfs\(uri\.trim\(\)\)/g) || []).length, 2);
  assert.match(mint, /hosted metadata URLs are not accepted/);
});
