import { FallbackProvider, FetchRequest, JsonRpcProvider } from "ethers";
import { parsePublicHttpsUrl } from "./market/uri.ts";
import { evmChainById } from "./chains.ts";

export { explainRpcError, withTimeout } from "./rpc-errors.ts";

/**
 * Base mainnet RPC endpoints for onchain reads, in priority order.
 * A single public endpoint can hang or rate-limit, so reads go through a
 * FallbackProvider with per-request timeouts and a dead endpoint fails
 * over instead of stalling the UI. (base-rpc.publicnode.com stopped
 * answering entirely on 2026-12-27 and was dropped from the list.)
 * Override the primary with NEXT_PUBLIC_BASE_RPC_URL; the override is
 * only honoured when it is a public https URL (see isValidBaseRpcUrl),
 * so a typo'd http/localhost value can never redirect reads.
 */
export const BASE_CHAIN_ID = 8453;

/** True for an RPC override we are willing to send reads to. */
export function isValidBaseRpcUrl(value: string | null | undefined): boolean {
  return parsePublicHttpsUrl(value) !== null;
}

export const BASE_RPC_URLS: string[] = [
  process.env.NEXT_PUBLIC_BASE_RPC_URL,
  "https://mainnet.base.org",
  "https://base.drpc.org",
  "https://base.meowrpc.com",
].filter(
  (url, index, all): url is string =>
    Boolean(url) && isValidBaseRpcUrl(url) && all.indexOf(url) === index
);

export const BASE_RPC_URL = BASE_RPC_URLS[0];

export const RPC_TIMEOUT_MS = 15_000;

let fallback: FallbackProvider | null = null;

/** Shared read provider: quorum 1, first healthy endpoint wins, 15s timeouts. */
export function getBaseProvider(): FallbackProvider {
  if (!fallback) {
    fallback = new FallbackProvider(
      BASE_RPC_URLS.map((url, index) => {
        const request = new FetchRequest(url);
        request.timeout = RPC_TIMEOUT_MS;
        return {
          // No staticNetwork: ethers detects the endpoint's chain and
          // rejects it if it is not Base (8453), so a misconfigured or
          // wrong-chain endpoint fails over instead of serving foreign
          // chain data as if it were Base.
          provider: new JsonRpcProvider(request, BASE_CHAIN_ID),
          priority: index + 1,
          stallTimeout: 4_000,
          weight: 1,
        };
      }),
      BASE_CHAIN_ID,
      { quorum: 1 }
    );
  }
  return fallback;
}

const chainProviders = new Map<number, FallbackProvider>();

/**
 * Read provider for any supported EVM chain (lib/chains.ts), built the
 * same way as Base: fallback endpoints, per-request timeout, and the
 * expected chain id so a misconfigured endpoint fails over instead of
 * serving another chain's data. Unsupported chain ids throw — reads are
 * never attempted on a chain the wallet does not support.
 */
export function getChainProvider(chainId: number): FallbackProvider {
  if (chainId === BASE_CHAIN_ID) return getBaseProvider();
  const cached = chainProviders.get(chainId);
  if (cached) return cached;
  const chain = evmChainById(chainId);
  if (!chain) throw new Error("Unsupported chain (" + String(chainId) + ").");
  const urls = chain.rpcUrls.filter((url) => isValidBaseRpcUrl(url));
  if (!urls.length) throw new Error("No RPC endpoint is configured for " + chain.name + ".");
  const provider = new FallbackProvider(
    urls.map((url, index) => {
      const request = new FetchRequest(url);
      request.timeout = RPC_TIMEOUT_MS;
      return {
        provider: new JsonRpcProvider(request, chain.chainId),
        priority: index + 1,
        stallTimeout: 4_000,
        weight: 1,
      };
    }),
    chain.chainId,
    { quorum: 1 }
  );
  chainProviders.set(chainId, provider);
  return provider;
}

/** Confirmation wait with a bound, so a stuck receipt cannot spin forever. */
export const TX_WAIT_TIMEOUT_MS = 180_000;

export async function waitForReceipt<T extends { status: number | null; logs?: readonly { address: string; topics: readonly string[]; data: string }[] } | null>(
  tx: { wait: (confirms?: number, timeout?: number) => Promise<T> },
  label = "Transaction",
  chainName = "Base"
): Promise<T> {
  try {
    return await tx.wait(1, TX_WAIT_TIMEOUT_MS);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (/timeout/i.test(message)) {
      throw new Error(
        label + " was submitted but no receipt arrived within " +
          Math.round(TX_WAIT_TIMEOUT_MS / 1000) +
          "s. It may still confirm — check the transaction on " + chainName + "'s explorer before retrying."
      );
    }
    throw error;
  }
}
