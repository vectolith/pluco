/** On-chain URI handling for token metadata and artwork. No dependencies. */

export const IPFS_GATEWAY = "https://gateway.lighthouse.storage/ipfs/";

/** Gateways tried in order when a CID cannot be read from the first one. */
export const IPFS_GATEWAYS = [IPFS_GATEWAY, "https://4everland.io/ipfs/", "https://ipfs.filebase.io/ipfs/"];

/**
 * True when an ipfs:// URI carries an actual CID path (Qm… or bafy…).
 * Placeholder paths such as ipfs://pluco/originals.json are not content-addressed
 * and no gateway can serve them, so callers skip the request instead of failing.
 */
export function isResolvableIpfs(uri: string): boolean {
  const path = uri.trim().replace(/^ipfs:\/\/(ipfs\/)?/, "");
  return /^(Qm[1-9A-HJ-NP-Za-km-z]{44}|b[a-z2-7]{20,})(\/|$)/.test(path);
}

/** Rewrite ipfs:// URIs to the public gateway; everything else is returned as-is. */
function normalizeUri(uri: string): string {
  if (!uri) return "";
  if (uri.startsWith("ipfs://ipfs/")) return IPFS_GATEWAY + uri.slice(12);
  if (uri.startsWith("ipfs://")) return IPFS_GATEWAY + uri.slice(7);
  return uri;
}

/**
 * Resolve a tokenURI to something fetchable: an http(s) URL (after gateway
 * rewrite) or an inline data:application/json URI. Any other scheme, including
 * javascript: and arbitrary data: types, is dropped.
 */
export function resolveUri(uri: string): string {
  const normalized = normalizeUri(uri);
  if (normalized.startsWith("https://") || normalized.startsWith("http://")) return normalized;
  if (normalized.startsWith("data:application/json;base64,") || normalized.startsWith("data:application/json,")) return normalized;
  return "";
}

const SAFE_IMAGE_DATA = /^data:image\/(png|jpeg|gif|webp|avif|svg\+xml)[;,]\s*(base64)?/i;

/**
 * Resolve a metadata image URI for use in an <img>. Only http(s), ipfs and
 * inline raster/vector image data URIs are allowed; script-bearing or unknown
 * schemes return "" so the UI falls back to its generated tile.
 */
export function safeImageUri(uri: string): string {
  const normalized = normalizeUri(uri);
  if (normalized.startsWith("https://") || normalized.startsWith("http://")) return normalized;
  if (SAFE_IMAGE_DATA.test(normalized)) return normalized;
  return "";
}
