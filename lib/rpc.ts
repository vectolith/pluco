/**
 * Base mainnet RPC endpoint used by every onchain read in the app.
 *
 * The public Base endpoint (mainnet.base.org) rate-limits eth_getLogs from
 * browsers, which broke the activity feed and other log scans. Default to a
 * public endpoint that serves log queries, and allow an override with
 * NEXT_PUBLIC_BASE_RPC_URL.
 */
export const BASE_RPC_URL = process.env.NEXT_PUBLIC_BASE_RPC_URL || "https://base-rpc.publicnode.com";

/** Turn an RPC failure into a short, readable message for the UI. */
export function explainRpcError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (/could not coalesce|request limit|rate limit|-32011|too many|failed to fetch|network|timeout/i.test(raw)) {
    return "Couldn't reach Base right now (the public RPC rate-limited the read). Retry in a moment.";
  }
  return raw.length > 160 ? raw.slice(0, 160) + "…" : raw;
}
