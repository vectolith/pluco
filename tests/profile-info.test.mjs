import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("Update profile info is separate from Account settings; Save name visibly persists", () => {
  const connect = read("app/connect/page.tsx");
  // Two separate sections/cards, profile first, each with its own anchor.
  assert.match(connect, /id="profile-info" aria-label="Update profile info"/);
  assert.match(connect, /id="account-settings" aria-label="Account settings"/);
  assert.ok(connect.indexOf('id="profile-info"') < connect.indexOf('id="account-settings"'));
  assert.match(connect, /<ProfileInfo \/>/);
  assert.match(connect, /<AccountSettings \/>/);

  const profile = read("components/account/profile-info.tsx");
  assert.match(profile, /Update profile info/);
  // Save verifies persistence by reading back before claiming saved.
  assert.match(profile, /const readBack = getPreferredName\(account!\);/);
  assert.match(profile, /if \(readBack !== saved\)/);
  assert.match(profile, /Saved\. Your chip now shows/);
  // Status renders inline under the form, and a live chip preview shows it.
  assert.match(profile, /<AccountChip address=\{account\} walletsCount=\{walletsCount\} \/>/);
  assert.match(profile, /Saved name: \{preferredName\}/);
  // Enter submits too.
  assert.match(profile, /onSubmit=\{\(event\) => \{ event\.preventDefault\(\); saveName\(\); \}\}/);

  const settings = read("components/account/account-settings.tsx");
  assert.doesNotMatch(settings, /Save name|Preferred name|Upload photo/);
  assert.match(settings, /Your wallets/);

  const view = read("components/market/profile-view.tsx");
  assert.match(view, /href="\/connect#profile-info"[\s\S]*?Update profile info/);
  // Single Account settings entry: drawer only, not on portfolio.
  assert.doesNotMatch(view, /Account settings/);
  const navbar = read("components/layout/navbar.tsx");
  assert.equal((navbar.match(/label: "Account settings"/g) || []).length, 1);
});

test("Import token layout cannot overlap on mobile", () => {
  const page = read("app/app/wallet/page.tsx");
  assert.match(page, /grid max-w-\[560px\] grid-cols-1 items-end gap-2 sm:grid-cols-\[160px_minmax\(0,1fr\)_auto\]/);
  assert.match(page, /h-11 w-full min-w-0 rounded-lg border border-line bg-ink px-3 py-2 font-mono/);
});
