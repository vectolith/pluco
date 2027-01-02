import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("footer is compact on mobile, roomier from sm up", () => {
  const footer = read("components/layout/footer.tsx");
  // Tight mobile padding/gaps; desktop spacing preserved.
  assert.match(footer, /py-6 text-\[11px\] text-faint sm:py-10/);
  assert.match(footer, /mb-5 flex sm:mb-8/);
  assert.match(footer, /gap-y-5 sm:grid-cols-4 sm:gap-y-8/);
  assert.match(footer, /mt-4 flex flex-col gap-1 border-t border-line pt-4 sm:mt-6 sm:pt-5/);
  // Links are 34px rows on phones (not absurd 44px rows stacked 10 deep),
  // full 44px tap target from sm up.
  assert.match(footer, /flex min-h-\[34px\] items-center sm:min-h-11/);
  assert.doesNotMatch(footer, /flex min-h-11 items-center/);
});
