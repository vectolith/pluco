import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  fetchPublicHttps,
  fetchPublicJson,
  fetchPublicText,
  MAX_PUBLIC_REDIRECTS,
} from "../lib/market/uri.ts";
import { fetchEvidenceDocument, safeEvidenceHref } from "../lib/claim-validation.ts";
import { verifyPublicTokenMetadata } from "../lib/metadata-validation.ts";
import {
  sniffArtworkImageType,
  validateArtworkFile,
  validateArtworkFileContents,
} from "../lib/artwork.ts";
import { lifiActionAddressesBound, priceImpactGate } from "../lib/wallet/trader-safety.ts";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");

function stubFetch(handler) {
  const original = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options = {}) => {
    calls.push({ url: String(url), options });
    return handler(String(url), options);
  };
  return { calls, restore: () => { globalThis.fetch = original; } };
}

function redirectTo(location, status = 302) {
  return new Response(null, { status, headers: { location } });
}

test("market index RLS migration locks tables and views, mirror identical", () => {
  const migration = read("supabase/migrations/20261230000300_pluco_market_index_rls.sql");
  const mirror = read("supabase/pluco-market-index-rls.sql");
  assert.equal(migration, mirror);
  for (const table of ["market_listings", "market_sales", "market_tokens"]) {
    assert.match(migration, new RegExp(`alter table public\\.${table} enable row level security`));
    assert.match(migration, new RegExp(`revoke all on table public\\.${table} from anon, authenticated`));
  }
  for (const view of ["token_stats", "collection_stats"]) {
    assert.match(migration, new RegExp(`alter view public\\.${view} set \\(security_invoker = on\\)`));
    assert.match(migration, new RegExp(`revoke all on table public\\.${view} from anon, authenticated`));
  }
  // No permissive policy is created for anon/authenticated.
  assert.doesNotMatch(migration, /create policy/);
});

test("fetchPublicHttps follows redirects manually and validates every hop", async () => {
  assert.equal(MAX_PUBLIC_REDIRECTS, 3);
  // Redirect to a private host: never requested.
  let stub = stubFetch((url) =>
    url === "https://example.com/meta.json"
      ? redirectTo("https://127.0.0.1/meta.json")
      : new Response("evil", { status: 200 }));
  try {
    assert.equal(await fetchPublicHttps("https://example.com/meta.json"), null);
    assert.deepEqual(stub.calls.map((c) => c.url), ["https://example.com/meta.json"]);
    assert.equal(stub.calls[0].options.redirect, "manual");
    assert.equal(stub.calls[0].options.credentials, "omit");
  } finally { stub.restore(); }

  // Redirect downgrading to http, or to a credentialed URL: never requested.
  for (const target of ["http://example.com/meta.json", "https://user:pass@example.com/meta.json", "https://localhost/meta.json"]) {
    stub = stubFetch(() => redirectTo(target));
    try {
      assert.equal(await fetchPublicHttps("https://example.com/meta.json"), null, target);
      assert.equal(stub.calls.length, 1, target);
    } finally { stub.restore(); }
  }

  // Relative redirect to a public path is followed.
  stub = stubFetch((url) =>
    url === "https://example.com/meta.json"
      ? redirectTo("/final.json")
      : new Response(JSON.stringify({ name: "ok" }), { status: 200, headers: { "content-type": "application/json" } }));
  try {
    assert.deepEqual(await fetchPublicJson("https://example.com/meta.json"), { name: "ok" });
    assert.deepEqual(stub.calls.map((c) => c.url), ["https://example.com/meta.json", "https://example.com/final.json"]);
  } finally { stub.restore(); }

  // More than 3 redirect hops is refused.
  stub = stubFetch((url) => {
    const n = Number(url.split("/").pop());
    return redirectTo("https://example.com/" + (n + 1));
  });
  try {
    assert.equal(await fetchPublicHttps("https://example.com/0"), null);
    assert.equal(stub.calls.length, 4); // initial + 3 followed hops
  } finally { stub.restore(); }

  // Exactly 3 hops to a final document succeeds.
  stub = stubFetch((url) => {
    const n = Number(url.split("/").pop());
    return n < 3 ? redirectTo("https://example.com/" + (n + 1)) : new Response("done", { status: 200 });
  });
  try {
    const response = await fetchPublicHttps("https://example.com/0");
    assert.equal(await response.text(), "done");
  } finally { stub.restore(); }
});

test("fetchPublicText caps the streamed body and declared length", async () => {
  let stub = stubFetch(() => new Response("x".repeat(5000), { status: 200 }));
  try {
    assert.equal(await fetchPublicText("https://example.com/doc", { maxBytes: 1024 }), null);
    assert.equal(await fetchPublicText("https://example.com/doc", { maxBytes: 8192 }), "x".repeat(5000));
  } finally { stub.restore(); }
  stub = stubFetch(() => new Response("small", { status: 200, headers: { "content-length": "999999" } }));
  try {
    assert.equal(await fetchPublicText("https://example.com/doc", { maxBytes: 1024 }), null);
  } finally { stub.restore(); }
});

test("metadata image check does not follow redirects to private hosts", async () => {
  const metadata = JSON.stringify({
    name: "Piece",
    image: "https://cdn.example.com/art.png",
    attributes: [],
  });
  const stub = stubFetch((url) => {
    if (url === "https://storage.example/piece.json") {
      return new Response(metadata, { status: 200, headers: { "content-type": "application/json" } });
    }
    if (url === "https://cdn.example.com/art.png") return redirectTo("https://169.254.169.254/art.png");
    return new Response("evil", { status: 200, headers: { "content-type": "image/png" } });
  });
  try {
    await assert.rejects(verifyPublicTokenMetadata("https://storage.example/piece.json"), /reachable image/);
    assert.ok(!stub.calls.some((c) => c.url.includes("169.254")), "private hop must never be requested");
  } finally { stub.restore(); }
});

test("evidence fetch uses the public-https guard, capped read and shape checks", async () => {
  assert.equal(safeEvidenceHref("https://127.0.0.1/claim.json"), null);
  assert.equal(safeEvidenceHref("javascript:alert(1)"), null);
  assert.equal(safeEvidenceHref("ipfs://pluco/claim.json"), null);
  assert.equal(safeEvidenceHref("ar://short"), null);
  assert.equal(safeEvidenceHref("https://example.org/claim.json"), "https://example.org/claim.json");

  const stub = stubFetch((url) =>
    url === "https://example.org/claim.json"
      ? redirectTo("https://10.0.0.1/claim.json")
      : new Response("evil", { status: 200 }));
  try {
    await assert.rejects(fetchEvidenceDocument("https://example.org/claim.json"), /could not be fetched/);
    assert.deepEqual(stub.calls.map((c) => c.url), ["https://example.org/claim.json"]);
    await assert.rejects(fetchEvidenceDocument("https://127.0.0.1/claim.json"), /Provide a public/);
    await assert.rejects(fetchEvidenceDocument("ipfs://pluco/claim.json"), /Provide a public/);
  } finally { stub.restore(); }

  const big = stubFetch(() => new Response("x".repeat(1_000_001), { status: 200 }));
  try {
    await assert.rejects(fetchEvidenceDocument("https://example.org/big.json"), /1 MB/);
  } finally { big.restore(); }
});

test("artwork magic-byte sniffing matches declared type", async () => {
  const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
  const jpeg = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const gif = new TextEncoder().encode("GIF89a......");
  const webp = Uint8Array.from([0x52, 0x49, 0x46, 0x46, 0x24, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);
  assert.equal(sniffArtworkImageType(png), "image/png");
  assert.equal(sniffArtworkImageType(jpeg), "image/jpeg");
  assert.equal(sniffArtworkImageType(gif), "image/gif");
  assert.equal(sniffArtworkImageType(webp), "image/webp");
  assert.equal(sniffArtworkImageType(new TextEncoder().encode("<svg xmlns=...")), null);
  assert.equal(sniffArtworkImageType(Uint8Array.from([0x89, 0x50])), null);

  assert.equal(validateArtworkFile({ type: "image/png", size: 1024 }, png), null);
  assert.match(validateArtworkFile({ type: "image/png", size: 1024 }, jpeg), /do not match/);
  assert.match(validateArtworkFile({ type: "image/png", size: 1024 }, new TextEncoder().encode("not an image!")), /do not match/);

  const renamed = new Blob([jpeg], { type: "image/png" });
  assert.match(await validateArtworkFileContents(renamed), /do not match/);
  const real = new Blob([png], { type: "image/png" });
  assert.equal(await validateArtworkFileContents(real), null);
});

test("price impact gate evaluates the guaranteed minimum output", () => {
  // Expected output fine (1% loss), minimum is a 10% loss: confirm.
  assert.equal(priceImpactGate(100, 99, 90).level, "confirm");
  assert.equal(priceImpactGate(100, 99, 99).level, "ok");
  assert.equal(priceImpactGate(100, 99, null).level, "no-reference");
  // Legacy two-argument behaviour unchanged.
  assert.equal(priceImpactGate(100, 99).level, "ok");
  assert.equal(priceImpactGate(100, 94).level, "confirm");
});

test("LI.FI action address binding requires both from and to", () => {
  const account = "0xAbC0000000000000000000000000000000000001";
  assert.equal(lifiActionAddressesBound({ fromAddress: account, toAddress: account.toLowerCase() }, account, account), true);
  assert.equal(lifiActionAddressesBound({ fromAddress: account }, account, account), false);
  assert.equal(lifiActionAddressesBound({ toAddress: account }, account, account), false);
  assert.equal(lifiActionAddressesBound({ fromAddress: account, toAddress: "0x0000000000000000000000000000000000000002" }, account, account), false);
  assert.equal(lifiActionAddressesBound(null, account, account), false);
  assert.equal(lifiActionAddressesBound({ fromAddress: account, toAddress: account }, null, account), false);
});

test("csp-report rejects oversized bodies and samples logs", async () => {
  const { POST } = await import("../app/api/csp-report/route.ts");
  const warnings = [];
  const originalWarn = console.warn;
  console.warn = (...args) => warnings.push(args.join(" "));
  try {
    // Declared length over the cap: dropped, still 204, nothing logged.
    const declared = new Request("https://example.com/api/csp-report/", {
      method: "POST",
      headers: { "content-length": "999999", "content-type": "application/reports+json" },
      body: JSON.stringify([{ type: "csp-violation", body: { effectiveDirective: "script-src", disposition: "report" } }]),
    });
    assert.equal((await POST(declared)).status, 204);
    assert.equal(warnings.length, 0);

    // Streamed body over the cap: dropped.
    const big = new Request("https://example.com/api/csp-report/", {
      method: "POST",
      body: JSON.stringify([{ type: "csp-violation", body: { effectiveDirective: "style-src", disposition: "report", padding: "x".repeat(20_000) } }]),
    });
    assert.equal((await POST(big)).status, 204);
    assert.equal(warnings.length, 0);

    // A flood of identical reports logs only the first few per window.
    for (let i = 0; i < 20; i += 1) {
      const req = new Request("https://example.com/api/csp-report/", {
        method: "POST",
        body: JSON.stringify([{ type: "csp-violation", body: { effectiveDirective: "img-src", disposition: "report" } }]),
      });
      assert.equal((await POST(req)).status, 204);
    }
    assert.equal(warnings.length, 5);
    assert.ok(warnings.every((line) => line.includes("[csp-report] img-src report")));
  } finally {
    console.warn = originalWarn;
  }
});

test("swap panel binds addresses, stores approval amount, shows BTC debit", () => {
  const source = read("components/market/multi-chain-token-market.tsx");
  // toAddress=account is sent for EVM-destination quotes.
  assert.match(source, /else if \(account\) params\.set\("toAddress", account\)/);
  // Quote-time and execute-time binding for EVM and BTC legs.
  assert.ok((source.match(/lifiActionAddressesBound\(/g) ?? []).length >= 3);
  // PSBT bound to the quoted amount at quote, execute and signing.
  assert.match(source, /validateLifiBitcoinPsbt\(psbtHex, bitcoinAddress!, bitcoinPublicKey!, rawAmount\)/);
  assert.match(source, /expectedFromAmountSats: BigInt\(quote\.action\.fromAmount\)/);
  assert.match(source, /Total Bitcoin debit/);
  assert.match(source, /Bitcoin outputs/);
  // Pending approval banner uses the stored amount, not the current quote.
  assert.match(source, /amount: required\.toString\(\)/);
  assert.match(source, /formatUnits\(BigInt\(pendingApproval\.amount\), pendingApproval\.decimals\)/);
  assert.doesNotMatch(source, /pendingApproval\.spender\} can pull up to \{formatUnits\(BigInt\(quote/);
  // Price impact gated on toAmountMin.
  assert.match(source, /referenceUsd\(to, BigInt\(result\.estimate\.toAmountMin\)/);
});

test("wallet send wires recipient warnings, account-bound review, in-flight guard", () => {
  const send = read("components/account/wallet-send.tsx");
  assert.match(send, /recipientWarning\(to, \{ self: account, knownContracts: knownContractsFor\(asset\) \}\)/);
  assert.match(send, /review\.account\.toLowerCase\(\) !== account\.toLowerCase\(\)/);
  assert.match(send, /key=\{selected\.key \+ ":" \+ account\}/);
  assert.match(send, /key=\{"bitcoin-send:" \+ bitcoinAddress\}/);
  assert.match(send, /const inFlight = useRef\(false\)/);
  assert.match(send, /if \(inFlight\.current \|\| busy\) return;/);
  const btcSend = read("components/account/bitcoin-send.tsx");
  assert.match(btcSend, /const inFlight = useRef\(false\)/);
  assert.match(btcSend, /if \(inFlight\.current \|\| busy\) return;/);
});

test("wallet session reuse verifies the session web3 identity", () => {
  const source = read("lib/wallet-session.ts");
  assert.match(source, /const existingWallet = existing\.session/);
  assert.match(source, /existingWallet === wallet &&\s*\n\s*walletLinkMatches/);
});

test("artwork uploads pin to IPFS and validate contents first", () => {
  const source = read("lib/artwork-storage.ts");
  assert.match(source, /validateArtworkFileContents/);
  assert.match(source, /pinFileToIpfs|pinJsonToIpfs/);
  assert.doesNotMatch(source, /getPublicUrl/);
});

test("claim surfaces fetch evidence through the guarded helper", () => {
  for (const path of ["components/creator/creator-claim-form.tsx", "components/creator/creator-claim-history.tsx"]) {
    const source = read(path);
    assert.match(source, /fetchEvidenceDocument\(/, path);
    assert.doesNotMatch(source, /await fetch\(url/, path);
  }
  const history = read("components/creator/creator-claim-history.tsx");
  assert.match(history, /safeEvidenceHref\(uri\)/);
  assert.doesNotMatch(history, /https:\/\/ipfs\.io\/ipfs\/" \+ uri\.slice/);
});
