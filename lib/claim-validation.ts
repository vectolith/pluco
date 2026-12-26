/** Pure validation helpers for creator authorship claims. No dependencies. */

export const EVIDENCE_URI_PATTERN = /^(https:\/\/|ipfs:\/\/|ar:\/\/)[^\s]{1,504}$/;
export const CONTENT_HASH_PATTERN = /^0x[0-9a-fA-F]{64}$/;
export const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";
export const MAX_EVIDENCE_BYTES = 1_000_000;
export const MAX_STATEMENT_LENGTH = 2000;
export const MAX_EXPIRY_DAYS = 3650;

export type ClaimDraft = {
  collection: string;
  tokenId: string;
  statement: string;
  contentHash: string;
  evidenceURI: string;
  validDays: string;
};

/** Resolve an evidence URI to a fetchable gateway URL; unsafe schemes return "". */
export function resolveEvidenceUri(uri: string): string {
  if (!EVIDENCE_URI_PATTERN.test(uri)) return "";
  if (uri.startsWith("ipfs://ipfs/")) return "https://gateway.lighthouse.storage/ipfs/" + uri.slice(12);
  if (uri.startsWith("ipfs://")) return "https://gateway.lighthouse.storage/ipfs/" + uri.slice(7);
  if (uri.startsWith("ar://")) return "https://arweave.net/" + uri.slice(5);
  return uri;
}

export type EvidenceFields = { statement: string; contentHash: string };

/**
 * Parse an evidence document. JSON documents may carry a statement and a
 * contentHash field; any other body is treated as plain text where the whole
 * document is the statement.
 */
export function parseEvidenceDocument(body: string): EvidenceFields {
  try {
    const parsed = JSON.parse(body) as Record<string, unknown>;
    if (parsed && typeof parsed === "object") {
      return {
        statement: typeof parsed.statement === "string" ? parsed.statement : body,
        contentHash: typeof parsed.contentHash === "string" ? parsed.contentHash : "",
      };
    }
  } catch {
    // Plain-text evidence documents use their complete text as the statement.
  }
  return { statement: body, contentHash: "" };
}

/**
 * Check that a fetched evidence body matches the claim. Returns an error
 * message, or null when the document is consistent with the draft.
 */
export function mismatchEvidence(body: string, statement: string, contentHash: string): string | null {
  if (body.length > MAX_EVIDENCE_BYTES) return "Evidence document exceeds the 1 MB verification limit.";
  const doc = parseEvidenceDocument(body);
  if (doc.statement.trim() !== statement.trim()) {
    return "The evidence document statement does not match the statement you entered.";
  }
  if (contentHash && doc.contentHash.toLowerCase() !== contentHash.toLowerCase()) {
    return "The evidence document must include a matching contentHash field when an artwork hash is supplied.";
  }
  return null;
}

/** Validate the claim form before wallet signing. Returns an error message, or null when valid. */
export function validateClaimDraft(draft: ClaimDraft): string | null {
  if (!/^0x[0-9a-fA-F]{40}$/.test(draft.collection) || draft.collection.toLowerCase() === ZERO_ADDRESS) {
    return "Enter a valid collection contract address.";
  }
  if (!draft.statement.trim()) return "Describe the authorship claim.";
  if (draft.statement.length > MAX_STATEMENT_LENGTH) return "Keep the authorship statement to 2000 characters or fewer.";
  if (!EVIDENCE_URI_PATTERN.test(draft.evidenceURI)) {
    return "Provide an HTTPS, IPFS or Arweave evidence URI (maximum 512 characters).";
  }
  if (draft.contentHash && !CONTENT_HASH_PATTERN.test(draft.contentHash)) {
    return "Content hash must be a 32-byte hex value.";
  }
  if (draft.tokenId && !/^\d+$/.test(draft.tokenId)) return "Token ID must be a non-negative integer.";
  const days = Number(draft.validDays);
  if (!Number.isInteger(days) || days < 0 || days > MAX_EXPIRY_DAYS) {
    return "Expiry must be between 0 and " + MAX_EXPIRY_DAYS + " days.";
  }
  return null;
}
