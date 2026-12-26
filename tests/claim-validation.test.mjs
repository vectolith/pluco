import assert from "node:assert/strict";
import { test } from "node:test";
import {
  MAX_EXPIRY_DAYS,
  mismatchEvidence,
  parseEvidenceDocument,
  resolveEvidenceUri,
  validateClaimDraft,
} from "../lib/claim-validation.ts";

const VALID = {
  collection: "0x1234567890abcdef1234567890abcdef12345678",
  tokenId: "",
  statement: "I created the artwork in this collection.",
  contentHash: "",
  evidenceURI: "https://example.org/claim.json",
  validDays: "0",
};

test("evidence URIs resolve to a fetchable URL only for allowed schemes", () => {
  assert.equal(resolveEvidenceUri("https://example.org/a.json"), "https://example.org/a.json");
  assert.equal(resolveEvidenceUri("ipfs://QmHash/claim.json"), "https://gateway.lighthouse.storage/ipfs/QmHash/claim.json");
  assert.equal(resolveEvidenceUri("ipfs://ipfs/QmHash"), "https://gateway.lighthouse.storage/ipfs/QmHash");
  assert.equal(resolveEvidenceUri("ar://abc123"), "https://arweave.net/abc123");
  assert.equal(resolveEvidenceUri("http://example.org/a.json"), "");
  assert.equal(resolveEvidenceUri("javascript:alert(1)"), "");
  assert.equal(resolveEvidenceUri("data:text/html,hi"), "");
  assert.equal(resolveEvidenceUri("https://example.org/with space"), "");
  assert.equal(resolveEvidenceUri("https://" + "a".repeat(505)), "");
});

test("evidence documents parse as JSON or plain text", () => {
  assert.deepEqual(parseEvidenceDocument('{"statement":"mine","contentHash":"0xabc"}'), { statement: "mine", contentHash: "0xabc" });
  assert.deepEqual(parseEvidenceDocument('{"statement":"mine"}'), { statement: "mine", contentHash: "" });
  assert.deepEqual(parseEvidenceDocument("plain text statement"), { statement: "plain text statement", contentHash: "" });
  assert.deepEqual(parseEvidenceDocument("null"), { statement: "null", contentHash: "" });
  assert.deepEqual(parseEvidenceDocument("[1,2]"), { statement: "[1,2]", contentHash: "" });
});

test("evidence mismatch checks statement text and optional content hash", () => {
  assert.equal(mismatchEvidence('{"statement":"  mine "}', "mine", ""), null);
  assert.equal(mismatchEvidence("mine", " mine ", ""), null);
  assert.match(mismatchEvidence("theirs", "mine", ""), /does not match/);
  assert.equal(mismatchEvidence('{"statement":"mine","contentHash":"0xAbC"}', "mine", "0xabc"), null);
  assert.match(mismatchEvidence('{"statement":"mine"}', "mine", "0xabc"), /contentHash/);
  assert.match(mismatchEvidence("x".repeat(1_000_001), "x".repeat(1_000_001), ""), /1 MB/);
});

test("claim draft validation rejects bad fields and accepts a valid draft", () => {
  assert.equal(validateClaimDraft(VALID), null);
  assert.equal(validateClaimDraft({ ...VALID, tokenId: "42", contentHash: "0x" + "a".repeat(64) }), null);
  assert.match(validateClaimDraft({ ...VALID, collection: "0x0" }), /collection contract/);
  assert.match(validateClaimDraft({ ...VALID, collection: "0x0000000000000000000000000000000000000000" }), /collection contract/);
  assert.match(validateClaimDraft({ ...VALID, statement: "   " }), /Describe/);
  assert.match(validateClaimDraft({ ...VALID, statement: "a".repeat(2001) }), /2000/);
  assert.match(validateClaimDraft({ ...VALID, evidenceURI: "http://example.org/a" }), /HTTPS, IPFS or Arweave/);
  assert.match(validateClaimDraft({ ...VALID, evidenceURI: "ipfs://" }), /HTTPS, IPFS or Arweave/);
  assert.match(validateClaimDraft({ ...VALID, contentHash: "0x1234" }), /32-byte hex/);
  assert.match(validateClaimDraft({ ...VALID, tokenId: "-1" }), /Token ID/);
  assert.match(validateClaimDraft({ ...VALID, tokenId: "1.5" }), /Token ID/);
  assert.match(validateClaimDraft({ ...VALID, validDays: "-1" }), /Expiry/);
  assert.match(validateClaimDraft({ ...VALID, validDays: String(MAX_EXPIRY_DAYS + 1) }), /Expiry/);
  assert.equal(validateClaimDraft({ ...VALID, validDays: String(MAX_EXPIRY_DAYS) }), null);
});
