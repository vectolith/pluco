import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("mobile navbar is compact and evenly arranged", () => {
  const navbar = read("components/layout/navbar.tsx");
  const alerts = read("components/layout/alerts-button.tsx");
  const css = read("app/globals.css");
  // 52px bar on mobile, 56px from sm up; page offset matches.
  assert.match(navbar, /h-\[52px\][^"]*sm:h-\[56px\]/);
  assert.match(css, /padding-top: 52px/);
  assert.match(css, /@media \(min-width: 640px\) \{ main \{ padding-top: 56px; \} \}/);
  // Menu, bell slot and account button share one 40px mobile size.
  assert.match(navbar, /glass focus-ring inline-flex h-10 w-10 shrink-0[^"]*sm:h-11 sm:w-11 xl:hidden/);
  assert.match(navbar, /inline-flex h-10 w-10 shrink-0 items-center justify-center sm:h-11 sm:w-11/);
  assert.match(alerts, /inline-flex h-10 w-10 items-center justify-center[^"]*sm:h-11 sm:w-11/);
  assert.match(navbar, /h-10 min-w-10 shrink-0[^"]*sm:h-11 sm:min-w-11/);
  // Avatar sits inside its button at 32px on mobile.
  assert.match(navbar, /<WalletAvatar address=\{address\} size=\{32\} \/>/);
});
