import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("1 mobile menu closes when the viewport grows to xl", () => {
  const nav = read("components/layout/navbar.tsx");
  assert.match(nav, /window\.matchMedia\("\(min-width: 1280px\)"\)/);
  assert.match(nav, /if \(event\.matches\) setMenuOpen\(false\)/);
  assert.match(nav, /query\.addEventListener\("change", onChange\)/);
});

test("2 alerts panel is dvh-capped and scrolls; every close marks seen", () => {
  const alerts = read("components/layout/alerts-button.tsx");
  assert.match(alerts, /max-h-\[calc\(100dvh-72px\)\] overflow-y-auto overscroll-contain/);
  assert.match(alerts, /sm:max-h-\[calc\(100dvh-76px\)\]/);
  // One central close path, used by toggle/Escape/outside/link/close.
  assert.match(alerts, /function closePanel\(restoreFocus = false\) \{\n    markAllSeen\(\);/);
  assert.ok((alerts.match(/closePanel(?:Ref\.current)?\(/g) ?? []).length >= 6, "all close paths route through closePanel");
  assert.doesNotMatch(alerts, /onClick=\{\(\) => setOpen\(false\)\}/);
});

test("3 /app has one top offset and the wallet page no double px", () => {
  const layout = read("app/app/layout.tsx");
  assert.doesNotMatch(layout, /className="[^"]*\bpt-6\b/);
  assert.match(layout, /\[&>main\]:pt-\[76px\]/);
  const wallet = read("app/app/wallet/page.tsx");
  assert.match(wallet, /<main className="mx-auto w-full max-w-\[620px\]">/);
});

test("4 uploader file input is out of tab order and the a11y tree", () => {
  const uploader = read("components/ui/artwork-uploader.tsx");
  assert.match(uploader, /type="file"\n        tabIndex=\{-1\}\n        aria-hidden="true"/);
  assert.doesNotMatch(uploader, /aria-label="Artwork image"/);
});

test("5 min-h-11 targets on docs/launch/mint/brand/community/uploader", () => {
  const docs = read("app/docs/page.tsx");
  assert.match(docs, /className="inline-flex min-h-11 items-center gap-1\.5 text-\[13px\] font-medium/);
  // FAQ padding lives on the summary so the whole row is the target.
  assert.match(docs, /<details key=\{question\} className="group">/);
  assert.match(docs, /<summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-5 py-5/);
  assert.match(docs, /className="max-w-\[680px\] pb-5/);
  for (const [file, pattern] of [
    ["app/launch/page.tsx", /inline-flex min-h-11 items-center gap-2 rounded-full bg-paper px-4 py-2\.5/],
    ["app/launch/page.tsx", /link-underline inline-flex min-h-11 items-center text-body hover:text-paper/],
    ["app/mint/page.tsx", /focus-ring mt-2 min-h-11 w-full rounded-lg border border-line bg-ink px-3 py-2\.5/],
    ["app/mint/page.tsx", /link-underline inline-flex min-h-11 items-center text-body/],
    ["app/brand/page.tsx", /focus-ring inline-flex min-h-11 items-center rounded-full/],
    ["app/community/page.tsx", /inline-flex min-h-11 items-center gap-2 border border-line px-4 py-3/],
    ["components/ui/artwork-uploader.tsx", /focus-ring mt-3 flex min-h-11 w-full items-center gap-3/],
    ["components/ui/artwork-uploader.tsx", /link-underline inline-flex min-h-11 items-center gap-1 text-body/],
  ]) {
    assert.match(read(file), pattern, file);
  }
});

test("6 search combobox reopens on ArrowDown, clamps active, syncs hover", () => {
  const nav = read("components/layout/navbar.tsx");
  assert.match(nav, /if \(!listOpen \|\| !options\.length\) \{/);
  assert.match(nav, /setActiveOption\(event\.key === "ArrowDown" \? 0 : -1\)/);
  assert.match(nav, /const clamped = Math\.min\(current, options\.length - 1\)/);
  assert.match(nav, /onOptionsChange=\{\(count\) => setActiveOption\(\(current\) => Math\.min\(current, count - 1\)\)\}/);
  assert.match(nav, /onActiveChange=\{setActiveOption\}/);
  const results = read("components/layout/search-results.tsx");
  assert.equal((results.match(/onMouseEnter=\{\(\) => onActiveChange\?\.\(/g) ?? []).length, 3);
  assert.match(results, /useEffect\(\(\) => \{ onOptionsChange\?\.\(optionCount\); \}/);
});

test("7 reveal is inert + visibility-hidden while hidden, no negative margin, no flash", () => {
  const reveal = read("components/ui/reveal.tsx");
  assert.match(reveal, /useLayoutEffect/);
  assert.match(reveal, /if \(rect\.top < window\.innerHeight\) return;/);
  assert.match(reveal, /node\.inert = true;/);
  assert.match(reveal, /node\.inert = false;/);
  assert.match(reveal, /\{ rootMargin: "0px" \}/);
  assert.doesNotMatch(reveal, /rootMargin: "[^"]*-\d/);
  const globals = read("app/globals.css");
  assert.match(globals, /\.reveal-hidden \{ opacity: 0; transform: translateY\(26px\); visibility: hidden; \}/);
  assert.match(globals, /\.reveal-shown \{[^}]*visibility: visible;/);
});

test("8 marquee scrolls under reduced motion and keys survive duplicates", () => {
  const globals = read("app/globals.css");
  assert.match(globals, /\.marquee \{ overflow-x: auto; -webkit-mask-image: none; mask-image: none; \}/);
  assert.match(globals, /\.marquee-group\[aria-hidden="true"\] \{ display: none; \}/);
  const marquee = read("components/marketing/marquee.tsx");
  assert.match(marquee, /items\.map\(\(item, index\) =>/);
  assert.match(marquee, /key=\{item \+ "-" \+ index\}/);
});

test("9 navbar alerts slot is always reserved (40px mobile, 44px sm+)", () => {
  const nav = read("components/layout/navbar.tsx");
  assert.match(nav, /inline-flex h-10 w-10 shrink-0 items-center justify-center sm:h-11 sm:w-11/);
  assert.match(nav, /alertsWanted \? <AlertsButton account=\{address\} \/> : <span aria-hidden="true" className="h-10 w-10 sm:h-11 sm:w-11" \/>/);
});

test("10 explore search input is full-height; bottom-nav search is a real 44px", () => {
  const explore = read("app/app/explore/page.tsx");
  assert.match(explore, /flex h-11 max-w-\[420px\] items-center gap-2 rounded-full border border-line px-3">/);
  assert.match(explore, /className="h-full min-w-0 flex-1 bg-transparent/);
  const bottomNav = read("components/layout/app-bottom-nav.tsx");
  assert.equal((bottomNav.match(/focus-ring grid h-11 w-11 shrink-0/g) ?? []).length, 2);
  assert.doesNotMatch(bottomNav, /touch-target focus-ring grid h-9/);
});

test("11 category strips are padded focusable regions", () => {
  assert.match(read("components/market/collections-view.tsx"),
    /<div tabIndex=\{0\} role="region" aria-label="Category" className="scrollbar-hide -mx-2 mt-2 flex gap-2 overflow-x-auto p-2/);
  assert.match(read("components/marketing/market-home.tsx"),
    /<div tabIndex=\{0\} role="region" aria-label="Browse by category" className="scrollbar-hide -mx-2 mt-4 flex gap-3 overflow-x-auto p-2/);
});

test("12 stale category/filter selections reset; live-listings retry + status", () => {
  const collections = read("components/market/collections-view.tsx");
  assert.match(collections, /if \(category !== "All" && collections\.length > 0 && !categories\.includes\(category\)\) \{\n    setCategory\("All"\);/);
  const explore = read("components/market/explore-view.tsx");
  assert.match(explore, /const categories = filters\.categories\.filter\(\(key\) => liveCategories\.has\(key\)\);/);
  assert.match(explore, /setFilters\(\{ \.\.\.filters, categories, collections: selectedCollections \}\);/);
  const live = read("components/marketing/live-listings.tsx");
  assert.match(live, /if \(prevFilterProp !== filter\) \{/);
  assert.match(live, /filters\.includes\(filter\) \? filter : "All"/);
  assert.match(live, /<div role="status" className="mt-10 flex items-center gap-3/);
  assert.match(live, /onClick=\{\(\) => void refresh\(\)\} className="btn-secondary shrink-0 px-4 text-\[12px\]">Retry<\/button>/);
  assert.match(live, /<p role="status" className="ml-auto num/);
  assert.match(live, /onClick=\{\(\) => setLocalFilter\("All"\)\}/);
  // ethers loads only on the send path, not for browsing listings.
  assert.doesNotMatch(live, /from "ethers"/);
  assert.match(live, /await import\("ethers"\)/);
});

test("13 dialogs inert siblings and lock documentElement scroll", () => {
  const dialog = read("components/ui/use-dialog.ts");
  assert.match(dialog, /document\.documentElement\.style\.overflow = "hidden";/);
  assert.match(dialog, /document\.documentElement\.style\.overflow = lockedOverflow;/);
  assert.doesNotMatch(dialog, /document\.body\.style\.overflow/);
  assert.match(dialog, /function inertSiblings\(container: HTMLElement\)/);
  assert.match(dialog, /sibling\.inert = true;/);
  assert.match(dialog, /const restoreInert = container \? inertSiblings\(container\)/);
  assert.match(dialog, /restoreInert\(\);/);
  assert.match(dialog, /document\.addEventListener\("pointerdown", onPointerDown\);/);
});

test("14 account drawer safe-area, skip-link outline, global anchor offset", () => {
  const nav = read("components/layout/navbar.tsx");
  assert.match(nav, /pr-\[max\(1\.5rem,env\(safe-area-inset-right\)\)\]/);
  assert.match(nav, /pt-\[max\(1\.5rem,env\(safe-area-inset-top\)\)\] shadow-2xl/);
  const globals = read("app/globals.css");
  assert.match(globals, /\.skip-link \{[^}]*min-height: 44px;/s);
  assert.match(globals, /\.skip-link:focus-visible \{\n  outline: 2px solid var\(--ink\);/);
  assert.match(globals, /:where\(\[id\]\) \{ scroll-margin-top: 72px; \}/);
});

test("15 text-shine falls back under forced colours", () => {
  const globals = read("app/globals.css");
  assert.match(globals, /@media \(forced-colors: active\) \{\n  \.text-shine \{ background: none; color: CanvasText; -webkit-text-fill-color: CanvasText; animation: none; \}/);
});

test("16 no backdrop-filter on cards/buttons; header/nav chrome keeps it", () => {
  const globals = read("app/globals.css");
  const btn = globals.slice(globals.indexOf("  .btn {"), globals.indexOf("  .btn-secondary {"));
  assert.doesNotMatch(btn, /backdrop-filter: blur/);
  const btnSecondary = globals.slice(globals.indexOf("  .btn-secondary {"), globals.indexOf("  .market-shell"));
  assert.doesNotMatch(btnSecondary, /backdrop-filter: blur/);
  // .glass (nav pills / bottom nav) and the header keep the blur.
  assert.match(globals, /\.glass \{[^}]*backdrop-filter: blur\(20px\) saturate\(180%\);/s);
  const glass = read("app/glass.css");
  const card = glass.slice(glass.indexOf(".card {"), glass.indexOf("/* Inputs stay bare"));
  assert.doesNotMatch(card, /backdrop-filter: var/);
  assert.match(glass, /header \{[^}]*backdrop-filter: var\(--glass-filter\);/s);
});

test("17 artwork surfaces use GatewayImg with deduped alt", () => {
  for (const file of [
    "app/app/page.tsx",
    "app/app/feed/page.tsx",
    "app/app/explore/page.tsx",
    "components/marketing/market-home.tsx",
    "components/market/rankings-view.tsx",
    "components/market/sweep-tray.tsx",
    "components/creator/creator-studio.tsx",
    "app/launch/page.tsx",
    "components/creator/collection-profile-fields.tsx",
  ]) {
    const source = read(file);
    assert.match(source, /import \{ GatewayImg \} from "@\/components\/ui\/gateway-img";/, file);
    assert.doesNotMatch(source, /<img src=\{(item\.image|cover|shown|row\.meta\.bannerImage|bannerPreview|logoPreview)/, file);
    assert.doesNotMatch(source, /alt=\{item\.name\}/, file);
  }
  assert.doesNotMatch(read("components/creator/collection-profile-fields.tsx"), /alt=\{label \+ " preview"\}/);
  // Local blob previews pass through GatewayImg instead of being rejected.
  assert.match(read("components/ui/gateway-img.tsx"), /src\.startsWith\("blob:"\) \? \[src\]/);
});

test("18 brand/token/chain icon paths go through asset()", () => {
  assert.match(read("components/ui/brand-icons.tsx"), /src=\{asset\("\/tokens\/base\.webp"\)\}/);
  assert.match(read("components/ui/brand-icons.tsx"), /src=\{asset\("\/brand\/metamask-fox\.svg"\)\}/);
  assert.match(read("components/ui/eth-icon.tsx"), /src=\{asset\("\/tokens\/eth\.webp"\)\}/);
  assert.match(read("components/ui/chain-icon.tsx"), /src=\{asset\(CHAIN_LOGOS\[chain\]\)\}/);
  const tokenIcon = read("components/ui/token-icon.tsx");
  assert.match(tokenIcon, /src=\{url\.startsWith\("\/"\) \? asset\(url\) : url\}/);
  assert.match(tokenIcon, /src=\{asset\(badge\)\}/);
  assert.match(tokenIcon, /logoUrl\.startsWith\("https:\/\/"\) \|\| logoUrl\.startsWith\("\/"\)/);
});
