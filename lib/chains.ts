/**
 * Chains PLUCO can mint and trade on. A creator picks one per collection; each chain has
 * its own registry, marketplace and collection-factory addresses (set by env when deployed).
 */

export type ChainId = 8453 | 4663 | 42161 | 137 | 56;

export type PlucoChain = {
  id: ChainId;
  name: string;
  short: string;
  rpcUrl: string;
  explorer: string;
  nativeCurrency: { name: string; symbol: string; decimals: number };
  contracts: {
    registry: string | null;
    marketplace: string | null;
    collectionFactory: string | null;
  };
  live: boolean;
};

function env(value: string | undefined): string | null {
  return value && /^0x[a-fA-F0-9]{40}$/.test(value) ? value : null;
}

export const CHAINS: PlucoChain[] = [
  {
    id: 8453,
    name: "Base",
    short: "Base",
    rpcUrl: process.env.NEXT_PUBLIC_BASE_RPC_URL || "https://base-rpc.publicnode.com",
    explorer: "https://basescan.org",
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
    contracts: {
      registry: env(process.env.NEXT_PUBLIC_VECTOLITH_REGISTRY) ?? "0x9218b355bb2e69a0f53e072c697e74e1ad63f9ff",
      marketplace: env(process.env.NEXT_PUBLIC_VECTOLITH_MARKETPLACE) ?? "0x0bbdc74bd7144a32f29196753fd7727995df8e3c",
      collectionFactory: env(process.env.NEXT_PUBLIC_PLUCO_COLLECTION_FACTORY),
    },
    live: true,
  },
  {
    id: 4663,
    name: "Robinhood Chain",
    short: "Robinhood",
    rpcUrl: process.env.NEXT_PUBLIC_ROBINHOOD_RPC_URL || "https://rpc.mainnet.chain.robinhood.com",
    explorer: "https://robinhoodchain.blockscout.com",
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
    contracts: {
      registry: env(process.env.NEXT_PUBLIC_ROBINHOOD_REGISTRY),
      marketplace: env(process.env.NEXT_PUBLIC_ROBINHOOD_MARKETPLACE),
      collectionFactory: env(process.env.NEXT_PUBLIC_ROBINHOOD_COLLECTION_FACTORY),
    },
    live: Boolean(env(process.env.NEXT_PUBLIC_ROBINHOOD_REGISTRY) && env(process.env.NEXT_PUBLIC_ROBINHOOD_MARKETPLACE)),
  },
];

export function chainById(id: number): PlucoChain | null {
  return CHAINS.find((chain) => chain.id === id) ?? null;
}

/** Chains a creator can launch a collection on right now. */
export function liveChains(): PlucoChain[] {
  return CHAINS.filter((chain) => chain.live);
}

export function explorerAddress(chain: PlucoChain, address: string): string {
  return `${chain.explorer}/address/${address}`;
}
