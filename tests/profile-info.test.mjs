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
  assert.match(view, /href="\/connect#account-settings"[\s\S]*?Account settings/);
});
