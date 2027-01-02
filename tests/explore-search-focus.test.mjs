import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("Explore search focus ring is pill-shaped, not a white rectangle", () => {
  const explore = read("app/app/explore/page.tsx");
  // Search lives in a rounded-full pill; the input itself is bare.
  assert.match(explore, /rounded-full border border-line px-3/);
  assert.match(explore, /id="app-explore-search"[\s\S]*?data-bare/);

  const globals = read("app/globals.css");
  // Inner bare input draws no rectangular outline on focus...
  assert.match(
    globals,
    /input\[data-bare\]:focus-visible,\ntextarea\[data-bare\]:focus-visible \{\n  outline: none;\n\}/,
  );
  // ...the pill container carries the ring, following its border-radius.
  assert.match(
    globals,
    /:has\(> input\[data-bare\]:focus-visible\),\n:has\(> textarea\[data-bare\]:focus-visible\) \{\n  outline: 2px solid var\(--paper\);\n  outline-offset: 2px;\n\}/,
  );
  // Bare rule must come after the global focus guarantee to win.
  assert.ok(
    globals.indexOf("input[data-bare]:focus-visible") >
      globals.indexOf(":where(a, button, input, textarea, select, summary, [tabindex]):focus-visible {\n  outline: 2px solid var(--paper);\n  outline-offset: 2px;"),
  );
});
