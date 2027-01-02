import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  fallbackMosaicSeed,
  isMosaicSeed,
  mosaicCells,
  mosaicStorageKey,
  randomMosaicSeed,
} from "../lib/wallet/mosaic.ts";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("mosaic seeds are random, unique and valid", () => {
  const seeds = new Set(Array.from({ length: 50 }, () => randomMosaicSeed()));
  assert.equal(seeds.size, 50);
  for (const seed of seeds) assert.ok(isMosaicSeed(seed));
  assert.equal(mosaicStorageKey("0xABC"), "pluco.mosaic-seed:0xabc");
  assert.ok(isMosaicSeed(fallbackMosaicSeed("0x" + "a".repeat(40))));
});

test("mosaic cells fill 5x5 mirrored, no letters in avatar", () => {
  const cells = mosaicCells(randomMosaicSeed());
  assert.equal(cells.length, 25);
  for (let row = 0; row < 5; row++) {
    assert.equal(cells[row * 5], cells[row * 5 + 4]);
    assert.equal(cells[row * 5 + 1], cells[row * 5 + 3]);
  }
  const avatar = read("components/account/wallet-avatar.tsx");
  assert.doesNotMatch(avatar, /const letter|toUpperCase\(\)|textShadow/);
  assert.match(avatar, /ensureMosaicSeed/);
  assert.match(avatar, /absolute inset-0 grid/);
  const settings = read("components/account/account-settings.tsx");
  const profile = read("components/account/profile-info.tsx");
  assert.match(profile, /Upload photo/);
  assert.match(profile, /Remove photo/);
  assert.match(profile, /photoFileToDataUrl/);
  assert.doesNotMatch(settings, /Upload photo/);
  assert.doesNotMatch(settings, /Shuffle avatar|shuffleMosaicSeed/);
});

test("owner percentages not editable and not prominent", () => {
  const launch = read("app/launch/page.tsx");
  assert.doesNotMatch(launch, /PLUCO mint fee ·/);
  assert.match(launch, /fee !== 250/);
  for (const path of [
    "app/about/page.tsx",
    "app/marketplace/page.tsx",
    "app/protocol/page.tsx",
    "app/trade/page.tsx",
    "components/marketing/creator-pitch.tsx",
    "components/marketing/protocol-stats.tsx",
    "components/marketing/live-listings.tsx",
  ]) {
    assert.doesNotMatch(read(path), /2\.5%|0\.5% swap fee/, path);
  }
  // Exact rates stay discreetly in legal + transaction/quote details.
  assert.match(read("app/legal/page.tsx"), /2\.5%/);
  assert.match(read("app/legal/page.tsx"), /0\.5%/);
  assert.match(read("lib/wallet/lifi-fee.ts"), /LIFI_INTEGRATOR_FEE_PERCENT/);
});
