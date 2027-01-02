"use client";

/**
 * Direct wallet-app SDK connectors (no aggregator modal):
 * - Coinbase Wallet via @coinbase/wallet-sdk
 * - MetaMask via @metamask/connect-evm (the maintained successor to the
 *   deprecated @metamask/sdk)
 * - Every other wallet app via the WalletConnect protocol provider
 *   (@walletconnect/universal-provider) with pluco's own QR / deeplink modal
 *   (the ethereum-provider QR modal is aggregator code, so it is not used).
 *
 * Each connector is dynamically imported on click/restore only and adapts its
 * SDK provider to the app's InjectedProvider EIP-1193 interface, so all
 * downstream ethers flows work unchanged.
 */

import { EVM_CHAINS, EVM_CHAIN_IDS } from "./chains.ts";
import {
  accountList,
  adaptProvider,
  BASE_CHAIN_ID,
  connectInjected,
  readChainId,
  type InjectedProvider,
  type RawSdkProvider,
} from "./injected-wallet.ts";

export { adaptProvider };

export type WalletAppId = "coinbase" | "metamask" | "walletconnect";

export type WalletAppSession = {
  id: WalletAppId;
  name: string;
  rdns: string;
  address: string;
  /** Null when the wallet's network could not be read — never guessed. */
  chainId: number | null;
  provider: InjectedProvider;
  disconnect: () => Promise<void>;
};

const APP_NAME = "PLUCO";

/**
 * Chain scope requested from every external wallet app: ALL supported
 * EVM chains, Base first (the marketplace/default chain). A wallet that
 * cannot do a chain simply never switches to it — the switch error is
 * surfaced in the UI, never silently swallowed — but the session is
 * asked for the full scope up front so no chain is unreachable merely
 * because connect only named Base.
 */
export function coinbaseAppChainIds(): number[] {
  return [...EVM_CHAIN_IDS];
}

export function metamaskSupportedNetworks(): Record<string, string> {
  return Object.fromEntries(
    EVM_CHAINS.map((chain) => ["0x" + chain.chainId.toString(16), chain.rpcUrls[0]]),
  );
}

export function metamaskConnectChainIds(): string[] {
  return EVM_CHAIN_IDS.map((chainId) => "0x" + chainId.toString(16));
}

// Least-privilege session methods: no eth_sign / eth_signTransaction /
// eth_signTypedData v1 (raw-hash and legacy typed-data signing this app
// never uses); personal_sign + EIP-712 v4 cover sign-in and permits.
const WC_METHODS = [
  "eth_sendTransaction",
  "personal_sign", "eth_signTypedData_v4",
  "wallet_switchEthereumChain", "wallet_addEthereumChain",
];
const WC_EVENTS = ["chainChanged", "accountsChanged"];

/**
 * WalletConnect namespaces: Base required (a wallet that cannot do
 * Base is refused at pairing), every other supported chain optional
 * with its RPC in rpcMap, so wallets that support them grant them in
 * the same session and wallets that do not still connect on Base.
 */
export function walletConnectNamespaces() {
  const rpcMap = Object.fromEntries(
    EVM_CHAINS.map((chain) => ["eip155:" + chain.chainId, chain.rpcUrls[0]]),
  );
  return {
    namespaces: {
      eip155: {
        chains: ["eip155:" + BASE_CHAIN_ID],
        methods: [...WC_METHODS],
        events: [...WC_EVENTS],
        rpcMap: { ["eip155:" + BASE_CHAIN_ID]: rpcMap["eip155:" + BASE_CHAIN_ID] },
      },
    },
    optionalNamespaces: {
      eip155: {
        chains: EVM_CHAIN_IDS.filter((id) => id !== BASE_CHAIN_ID).map((id) => "eip155:" + id),
        methods: [...WC_METHODS],
        events: [...WC_EVENTS],
        rpcMap,
      },
    },
  };
}

function appLogoUrl(): string {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
  return window.location.origin + basePath + "/brand/pluco-wordmark-white.png";
}

function baseRpcUrl(): string {
  return process.env.NEXT_PUBLIC_BASE_RPC_URL || "https://mainnet.base.org";
}

async function sessionFrom(
  id: WalletAppId,
  name: string,
  rdns: string,
  provider: InjectedProvider,
  disconnect: () => Promise<void>,
  known?: { address: string; chainId: number | null },
): Promise<WalletAppSession> {
  const address = known?.address ?? accountList(await provider.request({ method: "eth_accounts" }))[0];
  if (!address || !/^0x[0-9a-fA-F]{40}$/.test(address)) {
    throw new Error(name + " did not provide an account.");
  }
  const chainId = known?.chainId ?? await readChainId(provider);
  return { id, name, rdns, address, chainId, provider, disconnect };
}

// --- Coinbase Wallet -------------------------------------------------------

let coinbaseProvider: InjectedProvider | null = null;
let coinbaseProviderPromise: Promise<InjectedProvider> | null = null;
let coinbaseDisconnect: (() => Promise<void>) | null = null;

async function getCoinbaseProvider(): Promise<InjectedProvider> {
  if (coinbaseProvider) return coinbaseProvider;
  // Promise-deduped like MetaMask/WalletConnect: concurrent connect taps
  // must share one SDK instance, not race to create several.
  coinbaseProviderPromise ??= (async () => {
    const { createCoinbaseWalletSDK } = await import("@coinbase/wallet-sdk");
    const sdk = createCoinbaseWalletSDK({
      appName: APP_NAME,
      appLogoUrl: appLogoUrl(),
      appChainIds: coinbaseAppChainIds(),
      preference: { options: "all" },
    });
    const raw = sdk.getProvider();
    coinbaseProvider = adaptProvider(raw as RawSdkProvider);
    coinbaseDisconnect = async () => {
      try {
        await raw.disconnect();
      } finally {
        coinbaseProvider = null;
        coinbaseProviderPromise = null;
        coinbaseDisconnect = null;
      }
    };
    return coinbaseProvider;
  })();
  try {
    return await coinbaseProviderPromise;
  } catch (error) {
    coinbaseProviderPromise = null;
    throw error;
  }
}

export async function connectCoinbase(restore = false): Promise<WalletAppSession | null> {
  const provider = await getCoinbaseProvider();
  const session = await connectInjected(provider, restore);
  if (!session) return null;
  return sessionFrom("coinbase", "Coinbase Wallet", "coinbase", provider,
    () => coinbaseDisconnect?.() ?? Promise.resolve(),
    { address: session.account, chainId: session.chainId });
}

// --- MetaMask --------------------------------------------------------------

type MetaMaskClient = Awaited<ReturnType<typeof import("@metamask/connect-evm").createEVMClient>>;
let metamaskClient: MetaMaskClient | null = null;
let metamaskClientPromise: Promise<MetaMaskClient> | null = null;

async function getMetaMaskClient(): Promise<MetaMaskClient> {
  if (metamaskClient) return metamaskClient;
  metamaskClientPromise ??= (async () => {
    const { createEVMClient } = await import("@metamask/connect-evm");
    const client = await createEVMClient({
      dapp: { name: APP_NAME, url: window.location.origin, iconUrl: appLogoUrl() },
      api: {
        supportedNetworks: metamaskSupportedNetworks(),
      },
      analytics: { enabled: false },
    });
    metamaskClient = client;
    return client;
  })();
  try {
    return await metamaskClientPromise;
  } catch (error) {
    metamaskClientPromise = null;
    throw error;
  }
}

export async function connectMetaMask(restore = false): Promise<WalletAppSession | null> {
  const client = await getMetaMaskClient();
  const provider = adaptProvider(client.getProvider() as RawSdkProvider);
  const disconnect = async () => { await client.disconnect(); };
  if (restore) {
    // Session recovery happens inside createEVMClient; never prompt on restore.
    const address = client.selectedAccount ?? client.accounts[0];
    if (!address || client.status !== "connected") return null;
    return sessionFrom("metamask", "MetaMask", "metamask", provider, disconnect,
      { address, chainId: client.selectedChainId ? Number(BigInt(client.selectedChainId)) : await readChainId(provider) });
  }
  const { accounts, chainId } = await client.connect({ chainIds: metamaskConnectChainIds() as `0x${string}`[] });
  const address = accountList(accounts)[0];
  if (!address) throw new Error("MetaMask did not provide an account.");
  return sessionFrom("metamask", "MetaMask", "metamask", provider, disconnect,
    { address, chainId: Number(BigInt(chainId)) });
}

// --- WalletConnect (all other wallet apps) ---------------------------------

type WalletConnectProvider = Awaited<ReturnType<typeof import("@walletconnect/universal-provider").UniversalProvider.init>>;
let walletConnectProvider: WalletConnectProvider | null = null;
let walletConnectPromise: Promise<WalletConnectProvider> | null = null;

async function getWalletConnectProvider(projectId: string): Promise<WalletConnectProvider> {
  if (!projectId) throw new Error("WalletConnect is not configured.");
  if (walletConnectProvider) return walletConnectProvider;
  walletConnectPromise ??= (async () => {
    const { UniversalProvider } = await import("@walletconnect/universal-provider");
    // Init talks to the relay; on a phone it can hang forever, leaving
    // the tap stuck on "Preparing…" with no pairing URI ever shown.
    // Fail fast so the user can retry instead of waiting out 90s.
    const provider = await Promise.race([
      UniversalProvider.init({
        projectId,
        metadata: {
          name: APP_NAME,
          description: "Discover, collect and trade digital art on Base.",
          url: window.location.origin,
          icons: [appLogoUrl()],
        },
      }),
      new Promise<never>((_, reject) => {
        window.setTimeout(() => reject(new Error(
          "WalletConnect did not start. Check your connection, then tap Link / import existing wallet again.",
        )), 20_000);
      }),
    ]);
    walletConnectProvider = provider;
    return provider;
  })();
  try {
    return await walletConnectPromise;
  } catch (error) {
    walletConnectPromise = null;
    throw error;
  }
}

function walletConnectAccounts(raw: WalletConnectProvider): string[] {
  const accounts = raw.session?.namespaces?.eip155?.accounts ?? [];
  return accounts.map((account) => account.split(":").pop() ?? "").filter(Boolean);
}

export type DisplayUriHandler = (uri: string, abort: () => void) => void;

/** Read the chain honestly: null (unknown) when the wallet won't say. */
async function readChainIdOrNull(provider: InjectedProvider): Promise<number | null> {
  try {
    return await readChainId(provider);
  } catch {
    return null;
  }
}

/**
 * Verify the session is on Base, asking the wallet to switch when it is
 * not. Returns the resulting chain id, or null when it cannot be read —
 * callers surface "wrong/unknown network", never a guessed Base.
 */
async function ensureBase(
  raw: WalletConnectProvider,
  provider: InjectedProvider,
  allowSwitchPrompt = true,
): Promise<number | null> {
  raw.setDefaultChain("eip155:" + BASE_CHAIN_ID, baseRpcUrl());
  let chainId = await readChainIdOrNull(provider);
  if (allowSwitchPrompt && chainId !== null && chainId !== BASE_CHAIN_ID) {
    try {
      await provider.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0x" + BASE_CHAIN_ID.toString(16) }],
      });
    } catch {
      // The user can still switch from the wrong-network prompt in the UI.
    }
    chainId = await readChainIdOrNull(provider);
  }
  return chainId;
}

function pairWalletConnect(
  raw: WalletConnectProvider,
  onDisplayUri?: DisplayUriHandler,
): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    let settled = false;
    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      raw.removeListener("display_uri", onUri);
      try { raw.abortPairingAttempt(); } catch { /* already gone */ }
      reject(new Error("WalletConnect pairing timed out. Tap WalletConnect to try again."));
    }, 300000);
    let uriTimer = 0;
    const finish = (error?: unknown) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      window.clearTimeout(uriTimer);
      raw.removeListener("display_uri", onUri);
      if (error) reject(error);
      else resolve();
    };
    // No pairing URI within 20s means pairing never started (stale
    // provider/relay): abort and fail fast with a retry, never leave
    // the user staring at "Preparing…" for the full pairing window.
    uriTimer = window.setTimeout(() => {
      try { raw.abortPairingAttempt(); } catch { /* already gone */ }
      finish(new Error(
        "WalletConnect did not start. Tap Link / import existing wallet again — or use “Open in MetaMask app” to link inside MetaMask.",
      ));
    }, 20_000);
    const onUri = (uri: string) => {
      window.clearTimeout(uriTimer);
      onDisplayUri?.(uri, () => {
        try { raw.abortPairingAttempt(); } catch { /* already gone */ }
        finish(Object.assign(new Error("Wallet connection cancelled."), { code: 4001 }));
      });
    };
    raw.on("display_uri", onUri);
    // Base is a required namespace, not optional: a wallet that cannot do
    // Base is refused at pairing instead of connecting on the wrong chain.
    // Every other supported chain is optional (with rpcMap), so a wallet
    // that supports them grants the full scope in the same session.
    raw.connect(walletConnectNamespaces()).then(() => finish()).catch((error: unknown) => finish(error));
  });
}

/** Drop a (possibly stale) WalletConnect provider so pairing starts clean. */
async function resetWalletConnect(raw: WalletConnectProvider): Promise<void> {
  try {
    try { raw.abortPairingAttempt(); } catch { /* no pairing in flight */ }
    // Disconnect talks to the relay and can hang on a stale session;
    // never let cleanup block the retry it exists to enable.
    await Promise.race([
      raw.disconnect(),
      new Promise<void>((resolve) => { window.setTimeout(resolve, 3_000); }),
    ]);
  } catch {
    // A stale session may already be gone on the relay; reset locally anyway.
  } finally {
    if (walletConnectProvider === raw) {
      walletConnectProvider = null;
      walletConnectPromise = null;
    }
  }
}

/**
 * Drop any WalletConnect provider/pairing so the next attempt starts
 * clean. A timed-out link attempt abandons its pairing promise; left
 * in place, that half-open pairing poisons every retry on the device.
 */
export async function resetWalletConnectSession(): Promise<void> {
  const raw = walletConnectProvider;
  walletConnectProvider = null;
  walletConnectPromise = null;
  if (raw) await resetWalletConnect(raw);
}

export async function connectWalletConnect(
  projectId: string,
  restore = false,
  onDisplayUri?: DisplayUriHandler,
  options?: {
    promptSwitchToBase?: boolean;
    /** Always pair fresh: drop any existing session first so the
     *  pairing URI (and the wallet approval popup) actually fires.
     *  Linking needs this — reusing a stale session sends requests
     *  to a closed wallet app and hangs with nothing on screen. */
    freshPairing?: boolean;
    /** Do not read the chain over WalletConnect (that request also
     *  hangs when the wallet app is closed); report Base, the chain
     *  the link signature is made for. */
    skipChainRead?: boolean;
  },
): Promise<WalletAppSession | null> {
  const promptSwitchToBase = options?.promptSwitchToBase ?? true;
  let raw = await getWalletConnectProvider(projectId);
  if (options?.freshPairing && raw.session) {
    await resetWalletConnect(raw);
    raw = await getWalletConnectProvider(projectId);
  }
  const hadSession = Boolean(raw.session && walletConnectAccounts(raw).length);

  const buildSession = async (allowSwitchPrompt = true): Promise<WalletAppSession> => {
    const provider = adaptProvider(raw as RawSdkProvider);
    const current = raw;
    const disconnect = async () => { await resetWalletConnect(current); };
    const address = accountList(walletConnectAccounts(raw))[0];
    if (!address) throw new Error("WalletConnect did not provide an account.");
    const chainId = options?.skipChainRead
      ? BASE_CHAIN_ID
      : await ensureBase(raw, provider, allowSwitchPrompt);
    return sessionFrom("walletconnect", "WalletConnect", "walletconnect", provider, disconnect,
      { address, chainId });
  };

  if (restore) {
    if (!hadSession) return null;
    // Restore never prompts: a wrong-network session is reported as such
    // and the user switches from the UI when ready.
    return buildSession(false);
  }

  if (hadSession) {
    try {
      return await buildSession(promptSwitchToBase);
    } catch {
      // Existing session is stale/unusable: reset it and re-pair once
      // instead of failing every connect until storage is cleared by hand.
      await resetWalletConnect(raw);
      raw = await getWalletConnectProvider(projectId);
    }
  }

  try {
    await pairWalletConnect(raw, onDisplayUri);
  } catch (error) {
    const cancelled = (error as { code?: number } | null)?.code === 4001;
    if (!hadSession || cancelled) throw error;
    // Pairing over the remains of a stale session failed: one clean retry.
    await resetWalletConnect(raw);
    raw = await getWalletConnectProvider(projectId);
    await pairWalletConnect(raw, onDisplayUri);
  }
  return buildSession(promptSwitchToBase);
}

export async function connectWalletApp(
  id: WalletAppId,
  walletConnectProjectId: string,
  restore = false,
  onDisplayUri?: DisplayUriHandler,
): Promise<WalletAppSession | null> {
  if (id === "coinbase") return connectCoinbase(restore);
  if (id === "metamask") return connectMetaMask(restore);
  return connectWalletConnect(walletConnectProjectId, restore, onDisplayUri);
}
