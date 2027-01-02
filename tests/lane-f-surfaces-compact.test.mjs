import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(root, path), "utf8");

test("shared dialog hook: Escape, trap, scroll lock, focus restore", () => {
  const hook = read("components/ui/use-dialog.ts");
  assert.match(hook, /event\.key === "Escape"/);
  assert.match(hook, /event\.key !== "Tab"/);
  assert.match(hook, /document\.documentElement\.style\.overflow = "hidden"/);
  assert.match(hook, /previouslyFocused\.focus/);
  for (const file of [
    "components/account/walletconnect-modal.tsx",
    "components/market/multi-chain-token-market.tsx",
    "components/market/explore-view.tsx",
  ]) assert.match(read(file), /useDialog\(/, file + " must use the shared dialog hook");
});

test("token picker and mobile filter overlay carry dialog semantics", () => {
  const market = read("components/market/multi-chain-token-market.tsx");
  assert.match(market, /role="dialog" aria-modal="true" aria-label=\{"Choose a "/);
  assert.match(market, /ref=\{pickerRef\}/);
  const explore = read("components/market/explore-view.tsx");
  assert.match(explore, /role=\{railOverlay \? "dialog" : undefined\}/);
  assert.match(explore, /aria-modal=\{railOverlay \|\| undefined\}/);
  assert.match(explore, /matchMedia\("\(max-width: 1023px\)"\)/);
});

test("search dropdown cannot overflow a 320px viewport", () => {
  const search = read("components/layout/search-results.tsx");
  assert.doesNotMatch(search, /min-w-\[320px\]/);
  assert.match(search, /min-w-0 w-full max-w-\[calc\(100vw-24px\)\]/);
});

test("tap targets: alerts, form inputs, rankings links", () => {
  assert.match(read("components/layout/alerts-button.tsx"), /h-11 w-11/);
  for (const file of ["app/launch/page.tsx", "app/mint/page.tsx", "app/sell/page.tsx", "components/market/listing-manager.tsx"]) {
    assert.match(read(file), /min-h-11/, file);
  }
  assert.doesNotMatch(read("app/launch/page.tsx"), /px-3 py-2 text-sm text-paper"(?! min-h-11)/);
  assert.match(read("components/market/rankings-view.tsx"), /touch-target inline-flex max-w-full items-center py-2/);
});

test("fixed bottom bars reserve scroll clearance; toast is dismissible", () => {
  for (const file of ["components/market/collection-detail.tsx", "components/market/item-detail.tsx"]) {
    assert.match(read(file), /aria-hidden="true" className="h-\[88px\] lg:hidden"/, file);
  }
  const studio = read("components/creator/creator-studio.tsx");
  assert.match(studio, /aria-label="Dismiss notice"/);
  assert.match(studio, /onClick=\{\(\) => setNotice\(""\)\}/);
});

test("brand copy states the semantic-colour exception; verification frames claims as status", () => {
  assert.match(read("app/brand/page.tsx"), /semantic status colour/i);
  const verification = read("app/verification/page.tsx");
  assert.match(verification, /status page, not a destination/);
  assert.match(verification, /Creator claims status/);
});

test("global-error wordmark is a self-contained inline asset", () => {
  const boundary = read("app/global-error.tsx");
  assert.match(boundary, /data:image\/png;base64,/);
  assert.match(boundary, /alt="PLUCO"/);
});

test("compact density tokens shrink spacing/type, keep 44px and 16px-input floors", () => {
  const globals = read("app/globals.css");
  const glass = read("app/glass.css");
  
  assert.match(globals, /--text-sm: 0\.8125rem/);
  assert.match(globals, /font-size: 13\.5px/);
  assert.match(globals, /--spacing: 0\.2rem/);
  assert.match(globals, /padding-top: 56px/);
  assert.match(globals, /\.section-pad \{ padding-block: clamp\(2\.5rem, 6vw, 4\.5rem\)/);
  assert.match(glass, /\[class~="h-11"\][\s\S]*?min-height: 44px/);
  assert.match(glass, /\[class~="w-11"\][\s\S]*?min-width: 44px/);
  assert.match(glass, /input, select, textarea \{ font-size: 16px !important; \}/);
  assert.match(read("components/layout/navbar.tsx"), /h-\[56px\]/);
  assert.match(read("components/layout/page-hero.tsx"), /text-\[30px\][\s\S]*?sm:text-\[42px\]/);
  assert.match(read("components/marketing/market-home.tsx"), /text-\[33px\][\s\S]*?sm:text-\[49px\]/);
});
