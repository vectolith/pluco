"use client";

/**
 * Privy email embedded wallet bridge (OpenSea-style): "Continue with email"
 * sends a one-time code, Privy auto-creates a self-custodial embedded EVM
 * wallet for users without one, and the same wallet syncs across devices.
 *
 * ONE EVM wallet per account: its single address works on every EVM chain
 * the app supports (Base, Ethereum, Arbitrum, Optimism, Polygon, BNB Smart
 * Chain, Avalanche). ONE Bitcoin wallet per account: a Privy extended-chain
 * bitcoin-segwit wallet, created silently once after sign-in when the
 * account has none, restored from the account's linked wallets on every
 * login, exportable through Privy's secure window like the EVM wallet.
 *
 * The account wallet is created automatically as part of sign-up/sign-in
 * and re-attached automatically on every later login (same address, never a
 * new one). If automatic creation has not happened yet for a signed-in
 * account with no wallet, it is created silently once; an account that
 * already has a wallet never gets a second one.
 *
 * This wallet IS the PLUCO account: the same account collects and creates.
 *
 * This module is dynamically imported only when a public Privy App ID is
 * configured (NEXT_PUBLIC_PRIVY_APP_ID or privyAppId in public/config.json),
 * keeping the SDK out of the initial bundle. No Privy app secret ever belongs
 * in client code or the repo.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import {
  PrivyProvider,
  useExportWallet,
  useLinkAccount,
  useLinkWithSiwe,
  useLogin,
  useLoginWithPasskey,
  useSignupWithPasskey,
  usePrivy,
  useUnlinkEmail,
  useUnlinkOAuth,
  useUnlinkPasskey,
  useUnlinkWallet,
  useWallets,
  type PrivyProviderProps,
} from "@privy-io/react-auth";
import {
  useCreateWallet as useCreateExtendedWallet,
  useExportWallet as useExportExtendedWallet,
  useSignRawHash,
} from "@privy-io/react-auth/extended-chains";
import { BASE_CHAIN_ID, readChainId, type InjectedProvider } from "@/lib/injected-wallet";
import { EVM_CHAINS, type EvmChain } from "@/lib/chains";
import { adaptProvider, connectWalletConnect, resetWalletConnectSession } from "@/lib/wallet-apps";
import {
  bitcoinWalletFromUser,
  classifyBitcoinWalletCreationError,
  hasEmbeddedWalletOnUser,
  isEmbeddedWalletAlreadyExistsError,
  primaryEmbeddedWallet,
  shouldCreateBitcoinWallet,
  shouldCreateEmbeddedWallet,
} from "@/lib/wallet/account-wallet";
import {
  injectedWalletClientType,
  LINK_WALLET_ALREADY_LINKED_MESSAGE,
  LINK_WALLET_APPROVE_MESSAGE,
  LINK_WALLET_INJECTED_MESSAGE,
  LINK_WALLET_OPENING_MESSAGE,
  LINK_WALLET_SIGN_MESSAGE,
  LINK_WALLET_SUCCESS_MESSAGE,
  LINK_WALLET_TIMEOUT_MESSAGE,
  LINK_WALLET_TIMEOUT_MS,
  METAMASK_APP_LINK,
  metamaskWalletConnectDeepLink,
  personalSignMessageHex,
  shouldUseMetaMaskDeepLinkLink,
} from "@/lib/wallet/link-wallet";
import { passkeyErrorMessage } from "@/lib/wallet/passkey-flow";
import { detectInAppBrowser, googlePasskeyBlockedInApp, IN_APP_GOOGLE_MESSAGE } from "@/lib/wallet/in-app-browser";
import { chooseActiveWallet, summarizeAccountWallets, type AccountWalletSummary } from "@/lib/wallet/account-wallets";
import {
  freshUnlinkRow,
  linkErrorMessage,
  summarizeLinkedAccounts,
  type LinkedAccountSummary,
} from "@/lib/wallet/linked-accounts";

export type { LinkedAccountSummary };
export type { AccountWalletSummary };
export type LinkAccountKind = "email" | "google" | "passkey" | "wallet";

export type PrivyLoginMethod = "email" | "google" | "passkey" | "passkey-signup";

export type PrivyControls = {
  ready: boolean;
  authenticated: boolean;
  login: (method?: PrivyLoginMethod) => void;
  logout: () => Promise<void>;
  /** Post-login passkey enrolment (Privy linkPasskey); existing sign-ins only. */
  linkPasskey?: () => void;
  hasPasskey?: boolean;
  /** Linked sign-in methods/wallets on the Privy account (settings UI). */
  linkedAccounts: LinkedAccountSummary[];
  /** Link another sign-in method (Privy useLinkAccount). */
  linkAccount: (kind: LinkAccountKind) => void;
  /** Unlink one linked account by its summary row (Privy unlink hooks). */
  unlinkAccount: (row: LinkedAccountSummary) => Promise<void>;
  /** Last link/unlink failure, plain-language; null when none. */
  linkError: string | null;
  /** In-progress / success link status, plain-language; null when none. */
  linkStatus: string | null;
  /**
   * Tap-to-open wallet action for mobile linking. iOS Safari does not
   * open apps for JavaScript-triggered universal-link redirects, so
   * the pairing/sign deep link must be a real anchor the user taps.
   */
  linkAction: { label: string; href: string } | null;
  /** Every wallet on the account (embedded, linked external, Bitcoin). */
  accountWallets: AccountWalletSummary[];
  /** Create a NEW additional embedded wallet and make it active. */
  createAdditionalWallet: () => Promise<string>;
  /** Switch the active EVM wallet to another wallet on the account. */
  setActiveWallet: (address: string) => Promise<void>;
  /**
   * Open Privy's secure export window (recovery phrase / private key) for
   * the account's embedded EVM wallet. The phrase/key stays inside Privy's
   * isolated window and is never exposed to PLUCO.
   */
  exportWallet: (address?: string) => Promise<void>;
  /** The account's ONE Bitcoin wallet address (Privy bitcoin-segwit), or null while it is being created/unavailable. */
  bitcoinAddress: string | null;
  /** Compressed public key of the account's Bitcoin wallet (hex), or null when unavailable. */
  bitcoinPublicKey: string | null;
  /** True when the app/session could not create or use the Bitcoin wallet (extended chains not enabled). */
  bitcoinUnavailable: boolean;
  /**
   * Sign a 32-byte hash with the account's Bitcoin wallet (Privy raw sign,
   * secp256k1 ECDSA). Used to sign BIP143 sighashes for this wallet's own
   * P2WPKH inputs; PLUCO computes the sighash and assembles the transaction.
   */
  signBitcoinHash: (hash: string) => Promise<string>;
  /** Open Privy's secure export window for the account's Bitcoin wallet. */
  exportBitcoin: (address?: string) => Promise<void>;
};

export type PrivySession = {
  address: string;
  chainId: number;
  provider: InjectedProvider;
};

export type PrivyBridgeProps = {
  appId: string;
  onControls: (controls: PrivyControls | null) => void;
  onSession: (session: PrivySession | null) => void;
  onLoginError: (message: string, kind?: "login" | "wallet") => void;
  children: React.ReactNode;
};

/**
 * Privy chain object for a supported EVM chain (same shape the Base-only
 * config used): privy switches the embedded wallet between these with
 * wallet_switchEthereumChain. All EVM chains share the one address.
 */
function privyChain(chain: EvmChain) {
  let explorerName = "Explorer";
  try {
    explorerName = new URL(chain.explorer).hostname;
  } catch { /* keep generic label */ }
  return {
    id: chain.chainId,
    name: chain.name,
    nativeCurrency: {
      name: chain.nativeName,
      symbol: chain.nativeSymbol,
      decimals: chain.nativeDecimals,
    },
    rpcUrls: {
      default: { http: [...chain.rpcUrls] },
    },
    blockExplorers: {
      default: { name: explorerName, url: chain.explorer },
    },
  };
}

const supportedChains = EVM_CHAINS.map(privyChain);
const baseChain = supportedChains[0];

/** Reject if Privy's wallet plumbing hangs, so the UI can offer a retry. */
function withTimeout<T>(promise: Promise<T>, ms: number, message?: string): Promise<T> {
  let timer = 0;
  return Promise.race([
    promise,
    new Promise<never>((_resolve, reject) => {
      timer = window.setTimeout(
        () => reject(new Error(message ?? "Your email wallet took too long to load. Tap Continue again to retry.")),
        ms,
      );
    }),
  ]).finally(() => window.clearTimeout(timer));
}

function PrivySync({ onControls, onSession, onLoginError }: Omit<PrivyBridgeProps, "appId" | "children">) {
  const { ready, authenticated, logout, createWallet, user } = usePrivy();
  const [linkError, setLinkError] = useState<string | null>(null);
  const [linkStatus, setLinkStatus] = useState<string | null>(null);
  const [linkAction, setLinkAction] = useState<{ label: string; href: string } | null>(null);
  const linkInFlight = useRef(false);
  // Wallet linking can hang in Privy's modal ("Waiting for MetaMask")
  // when the wallet app never answers. Never trap the user there:
  // after the timeout, surface how to escape and retry. Success or a
  // Privy error clears the timer first.
  const linkWalletTimer = useRef<number | null>(null);
  const clearLinkWalletTimer = useCallback(() => {
    if (linkWalletTimer.current !== null) {
      window.clearTimeout(linkWalletTimer.current);
      linkWalletTimer.current = null;
    }
  }, []);
  useEffect(() => clearLinkWalletTimer, [clearLinkWalletTimer]);
  const link = useLinkAccount({
    onSuccess: () => { clearLinkWalletTimer(); setLinkError(null); setLinkStatus(LINK_WALLET_SUCCESS_MESSAGE); setLinkAction(null); },
    onError: (error) => { clearLinkWalletTimer(); setLinkStatus(null); setLinkAction(null); setLinkError(linkErrorMessage(error, "Linking that account")); },
  });
  const { linkPasskey, linkEmail, linkGoogle, linkWallet } = link;
  const { generateSiweMessage, linkWithSiwe } = useLinkWithSiwe();
  const { unlink: unlinkEmail } = useUnlinkEmail();
  const { unlink: unlinkOAuth } = useUnlinkOAuth();
  const { unlink: unlinkPasskey } = useUnlinkPasskey();
  const { unlink: unlinkWallet } = useUnlinkWallet();
  const linkedAccounts = summarizeLinkedAccounts(user?.linkedAccounts);
  const linkedAccountsKey = JSON.stringify(linkedAccounts);
  // Latest linked accounts for unlink recomputation: the controls
  // closure can lag a render behind Privy's user object, and a stale
  // summary must never authorize unlinking the last sign-in method.
  const linkedAccountsRef = useRef<unknown>(null);
  useEffect(() => { linkedAccountsRef.current = user?.linkedAccounts ?? null; }, [user?.linkedAccounts]);
  const { exportWallet } = useExportWallet();
  const { createWallet: createExtendedWallet } = useCreateExtendedWallet();
  const { exportWallet: exportExtendedWallet } = useExportExtendedWallet();
  const { signRawHash } = useSignRawHash();
  const hasPasskey = Boolean(user?.linkedAccounts?.some((row) => row.type === "passkey"));
  const [passkeyDismissed, setPasskeyDismissed] = useState(false);
  useEffect(() => {
    try {
      const dismissed = Boolean(user?.id && window.localStorage.getItem("pluco:passkey-prompt:" + user.id));
      queueMicrotask(() => setPasskeyDismissed(dismissed));
    } catch { /* prompt simply shows */ }
  }, [user?.id]);
  const { wallets, ready: walletsReady } = useWallets();
  const [preferredAddress, setPreferredAddress] = useState<string | null>(null);
  const userId = user?.id;
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = userId ? window.localStorage.getItem("pluco.active-wallet:" + userId) : null;
    } catch { saved = null; }
    queueMicrotask(() => setPreferredAddress(saved));
  }, [userId]);
  const savePreferred = useCallback((address: string | null) => {
    setPreferredAddress(address);
    try {
      if (userId) {
        if (address) window.localStorage.setItem("pluco.active-wallet:" + userId, address);
        else window.localStorage.removeItem("pluco.active-wallet:" + userId);
      }
    } catch { /* session-only choice */ }
  }, [userId]);
  const { login } = useLogin({
    onError: (error) => {
      const code = typeof error === "string" ? error : "";
      onLoginError(code.includes("exited") || code.includes("cancel")
        ? "Wallet connection cancelled."
        : "Sign-in did not complete. Try again.", "login");
    },
  });
  const { signupWithPasskey } = useSignupWithPasskey({
    onError: (error) => onLoginError(passkeyErrorMessage(error, "signup"), "login"),
  });
  const { loginWithPasskey } = useLoginWithPasskey({
    onError: (error) => onLoginError(passkeyErrorMessage(error, "login"), "login"),
  });
  const reported = useRef<string | null>(null);
  // Address Base was already forced for: forcing happens only on the
  // first report per address, never again on a later chainId change
  // (a swap legitimately switches chain mid-flow).
  const baseForcedFor = useRef<string | null>(null);
  const handledRetryNonce = useRef(0);
  const autoCreateAttempted = useRef(false);
  const btcCreateAttempted = useRef(false);
  const btcCreateAttempts = useRef(0);
  const btcRetryTimer = useRef<number | null>(null);
  const attemptBtcRef = useRef<(() => Promise<void>) | null>(null);
  const loadAttempt = useRef<{ key: string; at: number; nonce: number } | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);
  const [bitcoinUnavailable, setBitcoinUnavailable] = useState(false);

  // One wallet per account: the primary embedded wallet is the account's
  // EVM wallet on every login, never a fresh address. Its single address
  // works on every supported EVM chain.
  const embedded = primaryEmbeddedWallet(wallets);
  const activeWallet = chooseActiveWallet(wallets, preferredAddress, embedded);
  const accountWallets = summarizeAccountWallets(user?.linkedAccounts, activeWallet?.address ?? null);
  const accountWalletsKey = JSON.stringify(accountWallets);
  // The account already owns an embedded wallet (even if `wallets` has not
  // listed it yet): never create another one in that case.
  const hasLinkedEmbedded = hasEmbeddedWalletOnUser(user?.linkedAccounts);
  // The account's ONE Bitcoin wallet (bitcoin-segwit), read from its linked
  // wallets so every login restores the same address (and public key).
  const bitcoinWallet = bitcoinWalletFromUser(user?.linkedAccounts);
  const bitcoinAddress = bitcoinWallet?.address ?? null;
  const bitcoinPublicKey = bitcoinWallet?.publicKey ?? null;

  // Authenticated but no embedded wallet: createOnLogin may have failed
  // (or the account predates it). After a grace period for the automatic
  // creation, try createWallet once — silently, with no setup screen. A
  // later Continue tap retries it.
  const attemptCreateWallet = useCallback(async () => {
    try {
      await withTimeout(createWallet(), 60000);
      // useWallets updates with the new wallet and the session effect
      // below reports it; nothing else to do here.
    } catch (error) {
      // Automatic creation and this call raced: the wallet already exists,
      // so this is success. The wallets list reports the existing wallet.
      if (isEmbeddedWalletAlreadyExistsError(error)) return;
      // autoCreateAttempted stays set: no automatic retry loop. A manual
      // Continue tap calls attemptCreateWallet again directly.
      onLoginError(
        "You are signed in, but your email wallet could not be created. Tap Continue to try again, or connect a wallet app below.",
        "wallet",
      );
    }
  }, [createWallet, onLoginError]);

  useEffect(() => {
    if (!ready || !authenticated || embedded) {
      if (!authenticated || embedded) autoCreateAttempted.current = false;
      return;
    }
    if (!shouldCreateEmbeddedWallet({
      ready,
      authenticated,
      walletsReady,
      hasEmbeddedInWallets: Boolean(embedded),
      hasEmbeddedOnUser: hasLinkedEmbedded,
      alreadyAttempted: autoCreateAttempted.current,
    })) return;
    const timer = window.setTimeout(() => {
      if (autoCreateAttempted.current) return;
      autoCreateAttempted.current = true;
      void attemptCreateWallet();
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [ready, authenticated, walletsReady, embedded, hasLinkedEmbedded, attemptCreateWallet]);

  // One Bitcoin wallet per account: if the signed-in account has none yet,
  // create one silently once (idempotent — an existing one is never
  // duplicated). A failure never blocks the EVM wallet. Config failures
  // (extended chains not enabled for the app) mark Bitcoin unavailable;
  // transient failures (network/timeout/unknown) retry with backoff and
  // stay manually retryable instead of bricking Bitcoin for the session.
  const attemptCreateBitcoinWallet = useCallback(async () => {
    btcCreateAttempts.current += 1;
    try {
      await withTimeout(createExtendedWallet({ chainType: "bitcoin-segwit" }), 60000);
      setBitcoinUnavailable(false);
    } catch (error) {
      const failure = classifyBitcoinWalletCreationError(error);
      if (failure === "already-exists") return;
      if (failure === "config") {
        setBitcoinUnavailable(true);
        return;
      }
      // Transient: schedule a bounded retry; a Continue tap also retries.
      btcCreateAttempted.current = false;
      if (btcCreateAttempts.current < 3) {
        if (btcRetryTimer.current !== null) window.clearTimeout(btcRetryTimer.current);
        btcRetryTimer.current = window.setTimeout(() => {
          btcRetryTimer.current = null;
          if (btcCreateAttempted.current) return;
          btcCreateAttempted.current = true;
          void attemptBtcRef.current?.();
        }, 10_000 * btcCreateAttempts.current);
      } else {
        // Retries exhausted for now: say unavailable, but a Continue tap
        // resets the attempt budget and tries again.
        setBitcoinUnavailable(true);
      }
    }
  }, [createExtendedWallet]);
  useEffect(() => { attemptBtcRef.current = attemptCreateBitcoinWallet; }, [attemptCreateBitcoinWallet]);
  useEffect(() => () => {
    if (btcRetryTimer.current !== null) window.clearTimeout(btcRetryTimer.current);
  }, []);

  useEffect(() => {
    if (!ready || !authenticated) {
      if (!authenticated) {
        btcCreateAttempted.current = false;
        btcCreateAttempts.current = 0;
        if (btcRetryTimer.current !== null) {
          window.clearTimeout(btcRetryTimer.current);
          btcRetryTimer.current = null;
        }
        queueMicrotask(() => setBitcoinUnavailable(false));
      }
      return;
    }
    if (!shouldCreateBitcoinWallet({
      ready,
      authenticated,
      walletsReady,
      hasBitcoinOnUser: Boolean(bitcoinAddress),
      alreadyAttempted: btcCreateAttempted.current,
    })) return;
    const timer = window.setTimeout(() => {
      if (btcCreateAttempted.current) return;
      btcCreateAttempted.current = true;
      void attemptCreateBitcoinWallet();
    }, 7000);
    return () => window.clearTimeout(timer);
  }, [ready, authenticated, walletsReady, bitcoinAddress, attemptCreateBitcoinWallet]);

  // The account owns a wallet but this device has not loaded it: surface it
  // so the user can retry instead of waiting silently.
  useEffect(() => {
    if (!ready || !authenticated || embedded || !hasLinkedEmbedded || !walletsReady) return;
    const timer = window.setTimeout(() => {
      onLoginError(
        "You are signed in, and your wallet is on this account, but it could not be loaded on this device yet. Tap Continue to try again.",
        "wallet",
      );
    }, 12000);
    return () => window.clearTimeout(timer);
  }, [ready, authenticated, embedded, hasLinkedEmbedded, walletsReady, onLoginError]);

  useEffect(() => {
    onControls({
      ready,
      authenticated,
      login: (method = "email") => {
        if (authenticated && !embedded) {
          // Already signed in: a fresh login modal cannot help; retry
          // creating (or loading) the embedded wallet instead.
          if (hasLinkedEmbedded) {
            loadAttempt.current = null;
            setRetryNonce((nonce) => nonce + 1);
          } else {
            void attemptCreateWallet();
          }
          return;
        }
        if (authenticated && embedded) {
          // Signed in with a wallet whose session load failed earlier:
          // re-run the load instead of reopening the login modal. A
          // missing Bitcoin wallet is retried too (transient creation
          // failures and exhausted retries reset on this explicit tap).
          loadAttempt.current = null;
          setRetryNonce((nonce) => nonce + 1);
          if (!bitcoinAddress) {
            btcCreateAttempts.current = 0;
            btcCreateAttempted.current = true;
            setBitcoinUnavailable(false);
            void attemptCreateBitcoinWallet();
          }
          return;
        }
        if ((method === "google" || method === "passkey" || method === "passkey-signup") &&
            googlePasskeyBlockedInApp(detectInAppBrowser(
              window.navigator.userAgent,
              (window as Window & { ethereum?: { isMetaMask?: unknown } }).ethereum,
            ))) {
          onLoginError(IN_APP_GOOGLE_MESSAGE, "login");
          return;
        }
        if (method === "passkey-signup") {
          // Sign-up CREATES the passkey + account; the generic modal
          // passkey path only logs in and dead-ends new users.
          void signupWithPasskey().catch((error) =>
            onLoginError(passkeyErrorMessage(error, "signup"), "login"));
        } else if (method === "passkey") {
          void loginWithPasskey().catch((error) =>
            onLoginError(passkeyErrorMessage(error, "login"), "login"));
        } else {
          login({ loginMethods: [method] });
        }
      },
      logout,
      linkPasskey: () => { setLinkError(null); linkPasskey(); },
      hasPasskey,
      linkedAccounts: JSON.parse(linkedAccountsKey) as LinkedAccountSummary[],
      linkError,
      linkStatus,
      linkAction,
      linkAccount: (kind: LinkAccountKind) => {
        if (!authenticated) {
          setLinkError("Sign in with your account wallet first, then link another sign-in method.");
          return;
        }
        if (kind === "wallet" && linkInFlight.current) return;
        setLinkError(null);
        setLinkStatus(null);
        setLinkAction(null);
        try {
          if (kind === "email") linkEmail();
          else if (kind === "google") linkGoogle();
          else if (kind === "passkey") linkPasskey();
          else if ((window as Window & { ethereum?: { request?: unknown } }).ethereum?.request) {
            // Injected wallet (MetaMask app browser, desktop extension):
            // Privy's link modal dead-ends here on "Could not log in
            // with wallet" because wallet is not a sign-in method.
            // Link headlessly against the EXISTING signed-in account:
            // request accounts from the injected provider, sign Privy's
            // SIWE message there, linkWithSiwe as "injected". No modal,
            // no second login, the account session never changes.
            const injected = (window as Window & {
              ethereum: { request: (args: { method: string; params?: unknown }) => Promise<unknown> };
            }).ethereum;
            linkInFlight.current = true;
            setLinkStatus(LINK_WALLET_INJECTED_MESSAGE);
            void (async () => {
              try {
                const accounts = await withTimeout(
                  injected.request({ method: "eth_requestAccounts" }),
                  LINK_WALLET_TIMEOUT_MS, LINK_WALLET_TIMEOUT_MESSAGE);
                const address = Array.isArray(accounts) && typeof accounts[0] === "string"
                  ? accounts[0] : null;
                if (!address || !/^0x[0-9a-fA-F]{40}$/.test(address)) {
                  throw new Error("Your wallet did not provide an account.");
                }
                const already = summarizeLinkedAccounts(linkedAccountsRef.current).some(
                  (row) => row.kind === "wallet" && !row.embedded &&
                    row.id.toLowerCase() === address.toLowerCase());
                if (already) {
                  setLinkStatus(LINK_WALLET_ALREADY_LINKED_MESSAGE);
                  return;
                }
                // SIWE chain = the wallet's current chain when readable,
                // so the message matches what MetaMask shows; Base else.
                let chainId = "eip155:" + BASE_CHAIN_ID;
                try {
                  const current = await injected.request({ method: "eth_chainId" });
                  const parsed = typeof current === "string" ? Number.parseInt(current, 16) : NaN;
                  if (Number.isInteger(parsed) && parsed > 0) chainId = "eip155:" + parsed;
                } catch { /* keep Base */ }
                const message = await generateSiweMessage({ address, chainId });
                const signature = await withTimeout(injected.request({
                  method: "personal_sign",
                  params: [personalSignMessageHex(message), address],
                }), LINK_WALLET_TIMEOUT_MS, LINK_WALLET_TIMEOUT_MESSAGE);
                if (typeof signature !== "string" || !signature) {
                  throw new Error("Your wallet did not return a signature.");
                }
                await linkWithSiwe({
                  message,
                  signature,
                  chainId,
                  walletClientType: injectedWalletClientType(injected),
                  connectorType: "injected",
                });
                setLinkStatus(LINK_WALLET_SUCCESS_MESSAGE);
              } catch (error) {
                setLinkStatus(null);
                setLinkError(linkErrorMessage(error, "Linking that wallet"));
              } finally {
                linkInFlight.current = false;
              }
            })();
          } else if (shouldUseMetaMaskDeepLinkLink({
            userAgent: window.navigator.userAgent,
            hasInjectedWallet: Boolean(
              (window as Window & { ethereum?: unknown }).ethereum),
          })) {
            // iOS/Android Safari: Privy's modal never pops MetaMask
            // open ("Waiting for MetaMask" forever), and iOS does not
            // open apps for JavaScript-triggered universal-link
            // redirects either — a window.location deep link silently
            // goes nowhere on the device. Pair over WalletConnect
            // ourselves and surface the pairing URI as a real anchor
            // the user taps (a user gesture opens MetaMask's approval
            // popup), then sign Privy's SIWE message there the same
            // way and link headlessly. Immediate status on tap, an
            // in-flight guard, and a hard timeout: never a dead button.
            linkInFlight.current = true;
            setLinkStatus(LINK_WALLET_OPENING_MESSAGE);
            void (async () => {
              try {
                const projectId =
                  process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID ||
                  "399fb0ee03b4e2afa8d1682f56a11788";
                const session = await withTimeout(connectWalletConnect(
                  projectId,
                  false,
                  (uri) => {
                    const deepLink = metamaskWalletConnectDeepLink(uri);
                    if (deepLink) {
                      setLinkStatus(LINK_WALLET_APPROVE_MESSAGE);
                      setLinkAction({ label: "Approve in MetaMask", href: deepLink });
                    }
                  },
                  // Fresh pairing every time + no chain read over
                  // WalletConnect: reusing a stale session (or reading
                  // the chain from a closed MetaMask) hangs forever on
                  // "Preparing…" with no approval popup ever shown.
                  { promptSwitchToBase: false, freshPairing: true, skipChainRead: true },
                ), LINK_WALLET_TIMEOUT_MS, LINK_WALLET_TIMEOUT_MESSAGE);
                if (!session) throw new Error("MetaMask did not provide an account.");
                const alreadyLinked = summarizeLinkedAccounts(linkedAccountsRef.current).some(
                  (row) => row.kind === "wallet" && !row.embedded &&
                    row.id.toLowerCase() === session.address.toLowerCase());
                if (alreadyLinked) {
                  setLinkAction(null);
                  setLinkStatus(LINK_WALLET_ALREADY_LINKED_MESSAGE);
                  return;
                }
                const chainId = "eip155:" + BASE_CHAIN_ID;
                const message = await generateSiweMessage({
                  address: session.address,
                  chainId,
                });
                setLinkStatus(LINK_WALLET_SIGN_MESSAGE);
                setLinkAction({ label: "Sign in MetaMask", href: METAMASK_APP_LINK });
                const signature = await withTimeout(session.provider.request({
                  method: "personal_sign",
                  params: [personalSignMessageHex(message), session.address],
                }), LINK_WALLET_TIMEOUT_MS, LINK_WALLET_TIMEOUT_MESSAGE);
                if (typeof signature !== "string" || !signature) {
                  throw new Error("MetaMask did not return a signature.");
                }
                await linkWithSiwe({
                  message,
                  signature,
                  chainId,
                  walletClientType: "metamask",
                  connectorType: "wallet_connect_v2",
                });
                setLinkAction(null);
                setLinkStatus(LINK_WALLET_SUCCESS_MESSAGE);
              } catch (error) {
                // Drop the half-open pairing so the next tap pairs
                // clean instead of hanging on the abandoned attempt.
                void resetWalletConnectSession();
                setLinkAction(null);
                setLinkStatus(null);
                setLinkError(linkErrorMessage(error, "Linking that wallet"));
              } finally {
                linkInFlight.current = false;
              }
            })();
          } else {
            setLinkStatus("Opening the wallet link prompt… approve it in your wallet app.");
            linkWallet();
            clearLinkWalletTimer();
            linkWalletTimer.current = window.setTimeout(() => {
              linkWalletTimer.current = null;
              setLinkStatus(null);
              setLinkError(LINK_WALLET_TIMEOUT_MESSAGE);
            }, LINK_WALLET_TIMEOUT_MS);
          }
        } catch (error) {
          setLinkError(linkErrorMessage(error, "Linking that account"));
        }
      },
      unlinkAccount: async (row: LinkedAccountSummary) => {
        if (!authenticated) throw new Error("Sign in with your account wallet first.");
        // Recompute against the live linked accounts: the captured row
        // may be stale (another method just unlinked, embedded/Bitcoin
        // wallet misclassified earlier) and must not authorize this.
        const fresh = freshUnlinkRow(linkedAccountsRef.current, row);
        if (!fresh.row) throw new Error(fresh.blockedReason);
        const live = fresh.row;
        setLinkError(null);
        try {
          if (live.kind === "email") await unlinkEmail({ address: live.id });
          else if (live.kind === "google") await unlinkOAuth({ provider: "google", subject: live.id });
          else if (live.kind === "passkey") await unlinkPasskey({ credentialId: live.id });
          else await unlinkWallet({ address: live.id });
        } catch (error) {
          const message = linkErrorMessage(error, "Unlinking that account");
          setLinkError(message);
          throw new Error(message);
        }
      },
      accountWallets: JSON.parse(accountWalletsKey) as AccountWalletSummary[],
      createAdditionalWallet: async () => {
        if (!authenticated) throw new Error("Sign in first, then add a wallet.");
        setLinkError(null);
        try {
          const wallet = embedded || hasLinkedEmbedded
            ? await withTimeout(createWallet({ createAdditional: true }), 60000)
            : await withTimeout(createWallet(), 60000);
          const address = (wallet as { address?: string })?.address;
          if (!address) throw new Error("The new wallet was created but its address was not returned. Reload to see it.");
          savePreferred(address);
          return address;
        } catch (error) {
          const message = linkErrorMessage(error, "Creating a new wallet");
          setLinkError(message);
          throw new Error(message);
        }
      },
      setActiveWallet: async (address: string) => {
        if (!authenticated) throw new Error("Sign in first, then switch wallets.");
        const match = wallets.find((w) => w.address.toLowerCase() === address.toLowerCase());
        if (!match) {
          throw new Error("That wallet is linked but not connected on this device yet. Use Link / import existing wallet and approve it in the wallet app, then switch.");
        }
        savePreferred(match.address);
      },
      exportWallet: async (address?: string) => {
        const target = address || embedded?.address;
        const isEmbedded = Boolean(target) && (JSON.parse(accountWalletsKey) as AccountWalletSummary[]).some(
          (w) => w.kind === "embedded" && w.address.toLowerCase() === target!.toLowerCase());
        if (!authenticated || !target || !isEmbedded) {
          throw new Error("Recovery export is only available for an embedded account wallet.");
        }
        await exportWallet({ address: target });
      },
      bitcoinAddress: bitcoinUnavailable && !bitcoinAddress ? null : bitcoinAddress,
      bitcoinPublicKey: bitcoinUnavailable && !bitcoinAddress ? null : bitcoinPublicKey,
      bitcoinUnavailable: bitcoinUnavailable && !bitcoinAddress,
      signBitcoinHash: async (hash: string) => {
        if (!authenticated || !bitcoinAddress) {
          throw new Error("The wallet's Bitcoin address is not ready yet.");
        }
        if (!/^0x[0-9a-fA-F]{64}$/.test(hash)) {
          throw new Error("Invalid Bitcoin signature hash.");
        }
        const result = await signRawHash({
          address: bitcoinAddress,
          chainType: "bitcoin-segwit",
          hash: hash as `0x${string}`,
        });
        return result.signature;
      },
      exportBitcoin: async (address?: string) => {
        if (!authenticated || !bitcoinAddress) {
          throw new Error("The wallet's Bitcoin address is not ready to export yet.");
        }
        await exportExtendedWallet({ address: address || bitcoinAddress });
      },
    });
  }, [ready, authenticated, embedded, bitcoinAddress, bitcoinPublicKey, bitcoinUnavailable, hasLinkedEmbedded, login, logout, onControls, attemptCreateWallet, attemptCreateBitcoinWallet, linkEmail, linkGoogle, linkWallet, linkPasskey, hasPasskey, linkedAccountsKey, linkError, linkStatus, linkAction, generateSiweMessage, linkWithSiwe, unlinkEmail, unlinkOAuth, unlinkPasskey, unlinkWallet, exportWallet, exportExtendedWallet, signRawHash, clearLinkWalletTimer, accountWalletsKey, createWallet, savePreferred, wallets, signupWithPasskey, loginWithPasskey, onLoginError]);

  useEffect(() => () => onControls(null), [onControls]);

  useEffect(() => {
    if (!ready) return;
    if (!authenticated || !activeWallet) {
      if (reported.current !== null) {
        reported.current = null;
        baseForcedFor.current = null;
        onSession(null);
      }
      return;
    }
    // Report keyed by ADDRESS only. A later chainId change (a swap
    // switching to the pay chain, the user switching network) must
    // never re-force Base mid-flow: Base is forced only on the first
    // report per address. Provider chainChanged events keep the app's
    // chain state current after that.
    const addressKey = activeWallet.address.toLowerCase();
    const key = addressKey + ":" + activeWallet.chainId;
    if (reported.current === addressKey && handledRetryNonce.current === retryNonce) return;
    // A failed load must not retry in a tight loop just because the
    // wallets array identity changed; explicit Continue taps bump the
    // nonce and bypass this cooldown.
    const last = loadAttempt.current;
    if (last && last.key === key && last.nonce === retryNonce && Date.now() - last.at < 15000) return;
    loadAttempt.current = { key, at: Date.now(), nonce: retryNonce };
    let live = true;
    void (async () => {
      try {
        // Base is the default network on first report for this address;
        // the same address is valid on every supported EVM chain and
        // trading switches network before signing.
        if (baseForcedFor.current !== addressKey && activeWallet.chainId !== "eip155:" + BASE_CHAIN_ID) {
          await withTimeout(activeWallet.switchChain(BASE_CHAIN_ID), 60000);
        }
        const raw = await withTimeout(activeWallet.getEthereumProvider(), 60000);
        const provider = adaptProvider(raw as Parameters<typeof adaptProvider>[0]);
        const chainId = await readChainId(provider);
        if (!live) return;
        baseForcedFor.current = addressKey;
        reported.current = addressKey;
        handledRetryNonce.current = retryNonce;
        onSession({ address: activeWallet.address, chainId, provider });
      } catch (error) {
        // Allow a later retry to report this wallet again. The failure is
        // always surfaced to the provider, never swallowed here. A failed
        // first report does not mark Base as forced, so retry re-forces.
        reported.current = null;
        if (live) {
          onLoginError(error instanceof Error ? error.message : "Could not load your email wallet.", "wallet");
        }
      }
    })();
    return () => { live = false; };
  }, [ready, authenticated, activeWallet, onSession, onLoginError, retryNonce]);

  if (!ready || !authenticated || hasPasskey || passkeyDismissed) return null;
  return (
    <div role="status" className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-3 z-[96] max-w-[min(340px,calc(100vw-24px))] border border-line-strong bg-ink/95 p-4 text-[12px] leading-5 text-body shadow-2xl backdrop-blur-xl">
      <p className="font-medium text-paper">Add a passkey to this account?</p>
      <p className="mt-1 text-faint">
        Optional: next time you can sign in with a passkey instead of an
        email code. Same account, same wallet.
      </p>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => linkPasskey()}
          className="focus-ring inline-flex min-h-11 items-center rounded-full bg-paper px-4 text-[12px] font-semibold text-ink">
          Add passkey
        </button>
        <button type="button" onClick={() => {
            setPasskeyDismissed(true);
            try { if (user?.id) window.localStorage.setItem("pluco:passkey-prompt:" + user.id, "1"); } catch { /* session-only dismiss */ }
          }}
          className="focus-ring inline-flex min-h-11 items-center rounded-full border border-line px-4 text-[12px] text-mute">
          Not now
        </button>
      </div>
    </div>
  );
}

export default function PrivyBridge({ appId, onControls, onSession, onLoginError, children }: PrivyBridgeProps) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const config: PrivyProviderProps["config"] = {
    // Apple needs own Apple OAuth credentials in the Privy dashboard; add "apple" once configured.
    loginMethods: ["email", "google", "passkey"],
    appearance: {
      theme: "dark",
      accentColor: "#ffffff",
      logo: window.location.origin + basePath + "/brand/pluco-wordmark-white.png",
      walletList: ["metamask", "coinbase_wallet", "wallet_connect", "detected_wallets"],
      landingHeader: "Log in or sign up",
      loginMessage: "Your EVM Wallet is created automatically — one wallet for the EVM chains PLUCO supports and Bitcoin, synced across devices.",
    },
    embeddedWallets: {
      // Creates the wallet on first sign-in for accounts that have none;
      // an account that already has one keeps the same wallet on every login.
      // One EVM key/address serves every supported EVM chain.
      ethereum: { createOnLogin: "users-without-wallets" },
      solana: { createOnLogin: "off" },
    },
    // Sign-in stays email/Google/passkey (loginMethods above) and
    // external wallets connect through pluco's direct SDK buttons —
    // but LINKING a wallet to the account goes through Privy's modal,
    // which reaches MetaMask over WalletConnect. That needs external
    // wallets enabled plus the WalletConnect Cloud project id;
    // without them the modal waits for MetaMask forever on mobile.
    walletConnectCloudProjectId:
      process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "399fb0ee03b4e2afa8d1682f56a11788",
    externalWallets: { walletConnect: { enabled: true } },
    defaultChain: baseChain,
    supportedChains,
  };
  return (
    <PrivyProvider appId={appId} config={config}>
      <PrivySync onControls={onControls} onSession={onSession} onLoginError={onLoginError} />
      {children}
    </PrivyProvider>
  );
}
