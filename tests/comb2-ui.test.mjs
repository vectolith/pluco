import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("focus-inset ring is unlayered and used by the item-card link", () => {
  const globals = read("app/globals.css");
  const rule = globals.indexOf(".focus-inset:focus-visible");
  assert.ok(rule > globals.indexOf(":where(a, button"), "after the focus guarantee");
  // Unlayered: no @layer opens between the guarantee and the rule's close.
  assert.match(globals.slice(rule, rule + 160), /outline-offset: -2px;/);
  const card = read("components/market/item-card.tsx");
  assert.match(card, /className="focus-inset block rounded-2xl"/);
  assert.doesNotMatch(card, /focus-visible:-outline-offset-2/);
});

test("glass bg-surface border-color is not !important so state borders show", () => {
  const glass = read("app/glass.css");
  const surface = glass.slice(glass.indexOf('[class~="bg-surface"]:not(.skeleton)'));
  assert.match(surface.slice(0, 600), /border-color: transparent;/);
  assert.doesNotMatch(surface.slice(0, 600), /border-color: transparent !important/);
  assert.doesNotMatch(glass, /border-color: rgba\(255, 255, 255, 0\.18\) !important/);
  // Background glass itself stays forced.
  assert.match(surface.slice(0, 400), /border-box !important;/);
});

test("token chart shows no false alert when a path rendered", () => {
  const list = read("components/market/token-market-list.tsx");
  assert.match(list, /!path && seriesLoading \? \(/);
  assert.match(list, /\) : !path \? \(\s*<p role="alert"/);
  assert.match(list, /\) : null\}/);
});

test("explore filter overlay has a backdrop and clears the header (top 60px)", () => {
  const explore = read("components/market/explore-view.tsx");
  assert.match(explore, /aria-label="Close filters" onClick=\{\(\) => setRailOpen\(false\)\} className="fixed inset-0 z-\[94\][^"]*lg:hidden"/);
  assert.match(explore, /fixed inset-x-3 top-\[60px\] bottom-3 z-\[95\]/);
  assert.doesNotMatch(explore, /top-\[52px\] bottom-3/);
});

test("sweep tray is height-capped and scrolls as a whole", () => {
  const tray = read("components/market/sweep-tray.tsx");
  assert.match(tray, /max-h-\[calc\(100dvh-1\.5rem\)\][^"]*overflow-y-auto overscroll-contain/);
});

test("trending row link and token expand button are 44px targets", () => {
  assert.match(read("components/marketing/market-home.tsx"),
    /<Link href=\{collectionHref\(row\)\} className="flex min-h-\[44px\] items-center/);
  assert.match(read("components/market/token-market-list.tsx"),
    /className="flex min-h-\[44px\] min-w-0 flex-1 items-center gap-3 text-left"/);
});

test("collections visibleCount resets on search, sort and category change", () => {
  const view = read("components/market/collections-view.tsx");
  assert.match(view, /setQuery\(e\.target\.value\); setVisibleCount\(36\);/);
  assert.match(view, /setSort\(e\.target\.value as Sort\); setVisibleCount\(36\);/);
  assert.match(view, /setCategory\(c\); setVisibleCount\(36\);/);
});

test("live-listings category filters cover every launch category", () => {
  const live = read("components/marketing/live-listings.tsx");
  assert.ok(live.includes('const filters = ["All", ...COLLECTION_CATEGORIES];'),
    "filters = All + platform-allowed categories");
});

test("creator-pitch carries no dead animationDelay style", () => {
  const pitch = read("components/marketing/creator-pitch.tsx");
  assert.doesNotMatch(pitch, /animationDelay/);
  assert.match(pitch, /steps\.map\(\(step\) =>/);
});

test("fund-wallet anchor clears the fixed header", () => {
  assert.match(read("components/account/wallet-hub.tsx"),
    /<section id="fund-wallet" className="card scroll-mt-24 /);
});

test("gate and not-found use dvh with the header offset", () => {
  assert.match(read("components/account/account-gate.tsx"), /grid min-h-\[100dvh\] place-items-center/);
  assert.doesNotMatch(read("components/account/account-gate.tsx"), /min-h-screen/);
  assert.match(read("app/not-found.tsx"), /grid min-h-\[calc\(100dvh-56px\)\] place-items-center/);
  assert.doesNotMatch(read("app/not-found.tsx"), /70vh/);
});

test("blur diet: no backdrop-blur on grid cards/badges, chrome keeps it", () => {
  for (const file of [
    "components/market/item-card.tsx",
    "components/market/watch-button.tsx",
    "components/marketing/market-home.tsx",
  ]) {
    assert.doesNotMatch(read(file), /backdrop-blur/, file);
  }
  // Fixed chrome / tray blur is untouched, and circuitry stays guaranteed.
  assert.match(read("components/market/sweep-tray.tsx"), /backdrop-blur-xl/);
  assert.match(read("app/globals.css"), /\.circuitry \{\n  background-image:/);
});
