export type ChainConfig = {
  chainId: number;
  reownProjectId: string;
  originals: string;
  originalsDeploymentTx?: string;
  registry: string;
  marketplace: string;
  /** Previous immutable marketplace retained for existing listing settlement after cutover. */
  legacyMarketplace?: string;
  legacyMarketplaceDeploymentTx?: string;
  marketplaceDeploymentTx?: string;
  /** Enabled only after the unified marketplace is deployed and verified on Base. */
  marketplaceOffersEnabled?: boolean;
  creatorAttestation?: string;
  creatorAttestationDeploymentBlock?: number;
};

export const BASE_MAINNET = 8453;

export type Network = {
  name: string;
  short: string;
  currency: string;
  explorer: string;
  rpc: string;
};

export function networkFor(_chainId?: number): Network {
  return {
    name: "Base",
    short: "Base",
    currency: "ETH",
    explorer: "https://basescan.org",
        rpc: process.env.NEXT_PUBLIC_BASE_RPC_URL || "https://base-rpc.publicnode.com",
  };
}

const FALLBACK: ChainConfig = {
  chainId: Number(process.env.NEXT_PUBLIC_VECTOLITH_CHAIN_ID || BASE_MAINNET),
  reownProjectId: process.env.NEXT_PUBLIC_REOWN_PROJECT_ID || "399fb0ee03b4e2afa8d1682f56a11788",
  originals: process.env.NEXT_PUBLIC_VECTOLITH_ART_CONTRACT || "0x1f49c091da217f73493a5b517f490865dbabe15d",
  originalsDeploymentTx: process.env.NEXT_PUBLIC_VECTOLITH_ORIGINALS_DEPLOYMENT_TX || undefined,
  registry: process.env.NEXT_PUBLIC_VECTOLITH_REGISTRY || "0x9218b355bb2e69a0f53e072c697e74e1ad63f9ff",
  marketplace: process.env.NEXT_PUBLIC_VECTOLITH_MARKETPLACE || "0x0bbdc74bd7144a32f29196753fd7727995df8e3c",
  marketplaceDeploymentTx: process.env.NEXT_PUBLIC_VECTOLITH_MARKETPLACE_DEPLOYMENT_TX || undefined,
  creatorAttestation: process.env.NEXT_PUBLIC_VECTOLITH_CREATOR_ATTESTATION || undefined,
};

let cached: Promise<ChainConfig> | null = null;

export function loadChainConfig(): Promise<ChainConfig> {
  if (cached) return cached;

  cached = (async () => {
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
    try {
      const res = await fetch(basePath + "/config.json", { cache: "no-store" });
      if (!res.ok) return FALLBACK;
      const file = (await res.json()) as Partial<ChainConfig>;
      return {
        chainId: file.chainId === BASE_MAINNET ? BASE_MAINNET : FALLBACK.chainId,
        reownProjectId: typeof file.reownProjectId === "string" && file.reownProjectId.trim()
          ? file.reownProjectId : FALLBACK.reownProjectId,
        originals: isAddress(file.originals) ? file.originals! : FALLBACK.originals,
        originalsDeploymentTx: typeof file.originalsDeploymentTx === "string" && /^0x[0-9a-fA-F]{64}$/.test(file.originalsDeploymentTx) ? file.originalsDeploymentTx : FALLBACK.originalsDeploymentTx,
        registry: isAddress(file.registry) ? file.registry! : FALLBACK.registry,
        marketplace: isAddress(file.marketplace) ? file.marketplace! : FALLBACK.marketplace,
        legacyMarketplace: isAddress(file.legacyMarketplace) ? file.legacyMarketplace! : undefined,
        legacyMarketplaceDeploymentTx: typeof file.legacyMarketplaceDeploymentTx === "string" && /^0x[0-9a-fA-F]{64}$/.test(file.legacyMarketplaceDeploymentTx) ? file.legacyMarketplaceDeploymentTx : undefined,
        marketplaceOffersEnabled: file.marketplaceOffersEnabled === true,
        marketplaceDeploymentTx: typeof file.marketplaceDeploymentTx === "string" && /^0x[0-9a-fA-F]{64}$/.test(file.marketplaceDeploymentTx) ? file.marketplaceDeploymentTx : FALLBACK.marketplaceDeploymentTx,
        creatorAttestationDeploymentBlock: Number.isSafeInteger(file.creatorAttestationDeploymentBlock) && Number(file.creatorAttestationDeploymentBlock) >= 0 ? Number(file.creatorAttestationDeploymentBlock) : undefined,
        creatorAttestation: isAddress(file.creatorAttestation)
          ? file.creatorAttestation!
          : FALLBACK.creatorAttestation && isAddress(FALLBACK.creatorAttestation) ? FALLBACK.creatorAttestation : undefined,
      };
    } catch {
      return FALLBACK;
    }
  })();

  return cached;
}

export function isAddress(value: string | undefined | null): boolean {
  return Boolean(value && /^0x[0-9a-fA-F]{40}$/.test(value));
}

export function short(addr: string): string {
  return addr.slice(0, 6) + "…" + addr.slice(-4);
}

export function formatEth(wei: bigint): string {
  const whole = wei / BigInt(1e18);
  const rest = (wei % BigInt(1e18)).toString().padStart(18, "0").replace(/0+$/, "");
  return rest ? whole.toString() + "." + rest : whole.toString();
}

export function parseEth(value: string): bigint {
  const clean = value.trim();
  if (!/^(?:\d+(?:\.\d{0,18})?|\.\d{1,18})$/.test(clean)) {
    throw new Error("Enter an ETH amount with at most 18 decimal places.");
  }
  const [whole, frac = ""] = clean.split(".");
  const padded = (frac + "0".repeat(18)).slice(0, 18);
  const wei = BigInt((whole || "0") + padded);
  if (wei >= (BigInt(1) << BigInt(256))) throw new Error("ETH amount exceeds the contract limit.");
  return wei;
}

export function isTokenId(value: string): boolean {
  return /^\d+$/.test(value) && BigInt(value) < (BigInt(1) << BigInt(256));
}
