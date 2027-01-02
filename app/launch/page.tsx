"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Interface, type InterfaceAbi } from "ethers";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Loader2, Pause, Play, Plus, RefreshCw, Rocket, TriangleAlert } from "lucide-react";
import { PageHero } from "@/components/layout/page-hero";
import { GatewayImg } from "@/components/ui/gateway-img";
import { useWallet } from "@/components/account/wallet-provider";
import { trackWalletActivity } from "@/lib/wallet/activity";
import { WalletButtons } from "@/components/account/wallet-buttons";
import { BASE_MAINNET, isAddress, loadChainConfig, networkFor, parseEth, short } from "@/lib/chain-config";
import { collectionPageUrl } from "@/lib/artwork";
import { getBaseProvider, withTimeout } from "@/lib/rpc";
import { formatEthExact } from "@/lib/market/format";
import { classifyTxError } from "@/lib/tx-errors";
import { launchFingerprint, verifySha256Pin } from "@/components/creator/batch-c-core";
import { COLLECTION_ARTIFACT } from "@/lib/contracts";
import {
  CollectionProfileFields,
  EMPTY_PROFILE_FORM,
  publishCollectionProfileDetailed,
  type CollectionProfileForm,
} from "@/components/creator/collection-profile-fields";

import { COLLECTION_CATEGORIES, isCollectionCategory, type CollectionCategory } from "@/lib/collection-categories";
const CATEGORIES = COLLECTION_CATEGORIES;

type Artifact = { abi: InterfaceAbi; bytecode: string };

const TREASURY_DEFAULT = "0xcaEC37D3AdcE9a141BF5d78895cb3074Fae77AD9";
const REGISTRY_INTERFACE = new Interface([
  "function register(address collection, string name, string category, string metadataURI) returns (bool)",
  "function isRegistered(address collection) view returns (bool)",
  "function isActive(address collection) view returns (bool)",
]);
const SALE_INTERFACE = new Interface(["function saleOpen() view returns (bool)"]);
const CONTRACT_URI_INTERFACE = new Interface([
  "function contractURI() view returns (string)",
  "function setContractURI(string uri)",
]);
const PENDING_REGISTRATION_KEY = "pluco:pending-registration:v1";
const PENDING_REGISTRATIONS_KEY = "pluco:pending-registrations:v2";
const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";
const LAUNCH_FORM_KEY = "pluco:launch-form:v1";
const LAUNCHED_KEY = "pluco:launched-collections:v1";
type LaunchedRecord = { fingerprint: string; address: string; owner: string; at: number };
function loadLaunched(): LaunchedRecord[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(LAUNCHED_KEY) || "[]") as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((r): r is LaunchedRecord => Boolean(r && typeof r === "object" &&
      typeof (r as LaunchedRecord).fingerprint === "string" &&
      isAddress((r as LaunchedRecord).address) && isAddress((r as LaunchedRecord).owner)));
  } catch { return []; }
}
function storeLaunched(rows: LaunchedRecord[]) {
  try { window.localStorage.setItem(LAUNCHED_KEY, JSON.stringify(rows.slice(-20))); } catch { /* session guard remains */ }
}

type PendingRegistration = {
  /** Empty while the deploy transaction is still pending. */
  address: string;
  name: string;
  category: string;
  metadataURI: string;
  owner: string;
  deployTx: string;
  createdAt: number;
  /** Registered but delisted: registering again would revert. */
  delisted?: boolean;
  /** Registry registration confirmed; only the contractURI step may remain. */
  registered?: boolean;
  /** contractURI() on the collection contract points at metadataURI. */
  contractUriSet?: boolean;
  summary: {
    symbol: string;
    supply: string;
    price: string;
    perWallet: string;
    feeBps: string;
    treasury: string;
    royaltyReceiver: string;
  };
};

/** Records are keyed per collection (or per deploy tx while pending). */
function pendingKey(record: PendingRegistration): string {
  return record.address ? record.address.toLowerCase() : "tx:" + record.deployTx.toLowerCase();
}

function validPendingRecord(value: unknown): PendingRegistration | null {
  if (!value || typeof value !== "object") return null;
  const r = value as Record<string, unknown>;
  const summary = r.summary as Record<string, unknown> | null;
  const str = (v: unknown, max: number) => typeof v === "string" && v.length <= max;
  if (
    !(r.address === "" || (isAddress(r.address as string) && (r.address as string).toLowerCase() !== ZERO_ADDRESS)) ||
    !str(r.name, 200) || !(r.name as string).trim() ||
    !str(r.category, 100) ||
    !str(r.metadataURI, 2048) ||
    !isAddress(r.owner as string) || (r.owner as string).toLowerCase() === ZERO_ADDRESS ||
    !(r.deployTx === "" || /^0x[0-9a-fA-F]{64}$/.test(r.deployTx as string)) ||
    (r.address === "" && !/^0x[0-9a-fA-F]{64}$/.test(r.deployTx as string)) ||
    typeof r.createdAt !== "number" || !Number.isFinite(r.createdAt) || r.createdAt <= 0 ||
    !summary || typeof summary !== "object" ||
    !["symbol", "supply", "price", "perWallet", "feeBps", "treasury", "royaltyReceiver"].every(
      (key) => str(summary[key], 200)
    )
  ) {
    return null;
  }
  return {
    address: r.address as string,
    name: r.name as string,
    category: r.category as string,
    metadataURI: r.metadataURI as string,
    owner: r.owner as string,
    deployTx: r.deployTx as string,
    createdAt: r.createdAt,
    delisted: r.delisted === true,
    registered: r.registered === true,
    contractUriSet: r.contractUriSet === true,
    summary: summary as PendingRegistration["summary"],
  };
}

function loadPendingRegistrations(): PendingRegistration[] {
  try {
    const byKey = new Map<string, PendingRegistration>();
    const raw = window.localStorage.getItem(PENDING_REGISTRATIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      if (parsed && typeof parsed === "object") {
        for (const value of Object.values(parsed)) {
          const record = validPendingRecord(value);
          if (record) byKey.set(pendingKey(record), record);
        }
      }
    }
    // Migrate the old single-slot record instead of dropping it.
    const legacyRaw = window.localStorage.getItem(PENDING_REGISTRATION_KEY);
    if (legacyRaw) {
      const legacy = validPendingRecord(JSON.parse(legacyRaw));
      if (legacy && !byKey.has(pendingKey(legacy))) byKey.set(pendingKey(legacy), legacy);
      window.localStorage.removeItem(PENDING_REGISTRATION_KEY);
      storePendingRegistrations([...byKey.values()]);
    }
    return [...byKey.values()].sort((a, b) => a.createdAt - b.createdAt);
  } catch {
    return [];
  }
}

function storePendingRegistrations(records: PendingRegistration[]) {
  try {
    const byKey: Record<string, PendingRegistration> = {};
    for (const record of records) byKey[pendingKey(record)] = record;
    if (records.length) window.localStorage.setItem(PENDING_REGISTRATIONS_KEY, JSON.stringify(byKey));
    else window.localStorage.removeItem(PENDING_REGISTRATIONS_KEY);
  } catch {
    // Storage blocked: the in-page recovery button still works this session.
  }
}

export default function LaunchPage() {
  const router = useRouter();
  const { account, provider, switchChain, onBase, error: walletError } = useWallet();
  const [artifact, setArtifact] = useState<Artifact | null>(null);
  const [artifactError, setArtifactError] = useState("");
  const [artifactNonce, setArtifactNonce] = useState(0);
  const chainId = BASE_MAINNET;
  const [name, setName] = useState("");
  const [symbol, setSymbol] = useState("");
  const [supply, setSupply] = useState("100");
  const [price, setPrice] = useState("0.005");
  const [perWallet, setPerWallet] = useState("3");
  const [royalty, setRoyalty] = useState("");
  const [treasury, setTreasury] = useState(TREASURY_DEFAULT);
  const [feeBps, setFeeBps] = useState("250");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [address, setAddress] = useState("");
  const [txHash, setTxHash] = useState("");
  const [saleOpen, setSaleOpen] = useState<boolean | null>(null);
  const [registryAddress, setRegistryAddress] = useState("");
  const [registrationHash, setRegistrationHash] = useState("");
  const [registrationComplete, setRegistrationComplete] = useState(false);
  const [category, setCategory] = useState<CollectionCategory>(CATEGORIES[0]);
  const [profile, setProfile] = useState<CollectionProfileForm>(EMPTY_PROFILE_FORM);
  const [metadataUri, setMetadataUri] = useState("");
  const [pendingList, setPendingList] = useState<PendingRegistration[]>([]);
  const pending = pendingList[0] ?? null;

  function upsertPending(record: PendingRegistration) {
    setPendingList((current) => {
      const next = [...current.filter((row) => pendingKey(row) !== pendingKey(record)), record];
      storePendingRegistrations(next);
      return next;
    });
  }
  function removePending(record: PendingRegistration) {
    setPendingList((current) => {
      const next = current.filter((row) => pendingKey(row) !== pendingKey(record));
      storePendingRegistrations(next);
      return next;
    });
  }
  const [registering, setRegistering] = useState(false);
  const busyRef = useRef(false);
  // Acknowledgements keyed to the exact values they approve, so editing
  // the form after ticking never carries approval to new values.
  const [priceAck, setPriceAck] = useState("");
  const [contractAck, setContractAck] = useState("");
  const [contractWarning, setContractWarning] = useState("");
  const [launched, setLaunched] = useState<LaunchedRecord[]>([]);
  const formHydrated = useRef(false);
  const autoCheckedDeploy = useRef<Set<string>>(new Set());

  const net = networkFor(chainId);
  const logoPreview = useMemo(
    () => (profile.logoFile ? URL.createObjectURL(profile.logoFile) : ""),
    [profile.logoFile]
  );
  const bannerPreview = useMemo(
    () => (profile.bannerFile ? URL.createObjectURL(profile.bannerFile) : ""),
    [profile.bannerFile]
  );
  useEffect(() => {
    if (!logoPreview) return;
    return () => URL.revokeObjectURL(logoPreview);
  }, [logoPreview]);
  useEffect(() => {
    if (!bannerPreview) return;
    return () => URL.revokeObjectURL(bannerPreview);
  }, [bannerPreview]);

  useEffect(() => {
    queueMicrotask(() => setLaunched(loadLaunched()));
    try {
      const raw = window.localStorage.getItem(LAUNCH_FORM_KEY);
      if (raw) {
        const f = JSON.parse(raw) as Record<string, unknown>;
        const text = (k: string, max: number) => typeof f[k] === "string" ? (f[k] as string).slice(0, max) : null;
        queueMicrotask(() => {
          const v = (k: string, max: number, set: (x: string) => void) => { const t = text(k, max); if (t !== null) set(t); };
          v("name", 100, setName); v("symbol", 12, setSymbol); v("supply", 10, setSupply);
          v("price", 30, setPrice); v("perWallet", 10, setPerWallet); v("royalty", 60, setRoyalty);
          // Treasury/feeBps are fixed PLUCO defaults, never restored
          // from persisted form state: a stale saved value would show
          // one treasury in the (read-only) field, block deploy with
          // another in state, and warn about a change nobody made.
          setTreasury(TREASURY_DEFAULT); setFeeBps("250");
          const cat = text("category", 40); if (cat && isCollectionCategory(cat)) setCategory(cat);
          setProfile((cur) => ({ ...cur,
            description: text("description", 2000) ?? cur.description,
            website: text("website", 300) ?? cur.website,
            twitter: text("twitter", 120) ?? cur.twitter,
            discord: text("discord", 300) ?? cur.discord,
            instagram: text("instagram", 120) ?? cur.instagram,
            telegram: text("telegram", 120) ?? cur.telegram,
          }));
          formHydrated.current = true;
        });
      } else formHydrated.current = true;
    } catch { formHydrated.current = true; }
    void loadChainConfig().then((config) => setRegistryAddress(config.registry));
    const saved = loadPendingRegistrations();
    if (saved.length) {
      queueMicrotask(() => {
        setPendingList(saved);
        const first = saved.find((row) => row.address) ?? saved[0];
        if (first.address) setAddress(first.address);
        setTxHash(first.deployTx || "");
      });
    }
  }, []);

  useEffect(() => {
    let live = true;
    fetch((process.env.NEXT_PUBLIC_BASE_PATH || "") + COLLECTION_ARTIFACT.path)
      .then(async (r) => {
        if (!r.ok) throw new Error("HTTP " + r.status);
        const bytes = await r.arrayBuffer();
        // Verify the exact fetched bytes against the pinned SHA-256
        // before trusting the ABI/bytecode a deployment signs with.
        if (!(await verifySha256Pin(bytes, COLLECTION_ARTIFACT.sha256))) {
          throw new Error("artifact hash mismatch");
        }
        return JSON.parse(new TextDecoder().decode(bytes)) as Artifact;
      })
      .then((data) => {
        if (!live) return;
        if (!data || !Array.isArray(data.abi) || typeof data.bytecode !== "string") {
          throw new Error("malformed artifact");
        }
        setArtifact(data);
        setArtifactError("");
      })
      .catch(() => {
        if (!live) return;
        setArtifact(null);
        setArtifactError("The collection contract could not be loaded, so deployment is unavailable right now.");
      });
    return () => { live = false; };
  }, [artifactNonce]);

  // Derived rather than mirrored into state: an empty field means "use my own
  // wallet", which follows the connected account without a render loop.
  const royaltyAddress = royalty || account || "";
  // Persist form text locally (files cannot persist; re-attach artwork after reload).
  useEffect(() => {
    if (!formHydrated.current) return;
    try {
      window.localStorage.setItem(LAUNCH_FORM_KEY, JSON.stringify({
        // treasury/feeBps deliberately not persisted (fixed defaults).
        name, symbol, supply, price, perWallet, royalty, category,
        description: profile.description, website: profile.website,
        twitter: profile.twitter, discord: profile.discord,
        instagram: profile.instagram, telegram: profile.telegram,
      }));
    } catch { /* storage blocked */ }
  }, [name, symbol, supply, price, perWallet, royalty, treasury, feeBps, category,
      profile.description, profile.website, profile.twitter, profile.discord,
      profile.instagram, profile.telegram]);
  const currentFingerprint = launchFingerprint({
    name, symbol, supply, price, perWallet, feeBps, treasury,
    royaltyReceiver: royaltyAddress, category,
  });
  const launchedMatch = account
    ? launched.find((r) => r.fingerprint === currentFingerprint && r.owner.toLowerCase() === account.toLowerCase()) ?? null
    : null;
  function recordLaunched(addressValue: string, owner: string, fingerprint: string) {
    setLaunched((cur) => {
      const next = [...cur.filter((r) => r.fingerprint !== fingerprint),
        { fingerprint, address: addressValue, owner, at: Date.now() }];
      storeLaunched(next);
      return next;
    });
  }

  /** Chain + account must still match what the UI showed, immediately
   *  before every transaction (wallets can switch mid-flow). */
  async function assertChainAndAccount() {
    if (!provider || !account) throw new Error("Connect a wallet first.");
    const [chainHex, accounts] = await Promise.all([
      provider.request({ method: "eth_chainId" }) as Promise<string>,
      provider.request({ method: "eth_accounts" }) as Promise<string[]>,
    ]);
    if (parseInt(chainHex, 16) !== BASE_MAINNET) {
      throw new Error("Your wallet is not on Base mainnet (chain 8453). Nothing was sent.");
    }
    if (!Array.isArray(accounts) || !accounts.some((a) => a.toLowerCase() === account.toLowerCase())) {
      throw new Error("The wallet account changed. Reconnect the account shown above — nothing was sent.");
    }
  }

  /** Simulate, assert, then send. Simulation failure = nothing sent. */
  async function sendTx(tx: { to?: string; data: string; value?: string }) {
    if (!provider || !account) throw new Error("Connect a wallet first.");
    await provider.request({ method: "eth_call", params: [{ from: account, ...tx }, "latest"] });
    await assertChainAndAccount();
    const hash = String(await provider.request({
      method: "eth_sendTransaction",
      params: [{ from: account, ...tx }],
    }));
    trackWalletActivity(account, "launch", "Collection launch transaction on Base", hash);
    return hash;
  }

  async function waitFor(addressHash: string) {
    if (!provider) return null;
    for (let i = 0; i < 40; i++) {
      try {
        const receipt = (await provider.request({
          method: "eth_getTransactionReceipt",
          params: [addressHash],
        })) as { status?: string; contractAddress?: string } | null;
        if (receipt) return receipt;
      } catch {
        // Polling failure = submitted-but-unknown, never "failed".
      }
      await new Promise((r) => setTimeout(r, 2500));
    }
    return null;
  }


  /** Read the real sale state from the collection contract; never assume it. */
  async function readSaleOpen(collection: string): Promise<boolean | null> {
    if (!provider) return null;
    try {
      const result = (await provider.request({
        method: "eth_call",
        params: [{ to: collection, data: SALE_INTERFACE.encodeFunctionData("saleOpen") }, "latest"],
      })) as string;
      const [open] = SALE_INTERFACE.decodeFunctionResult("saleOpen", result);
      return Boolean(open);
    } catch {
      return null;
    }
  }

  async function refreshSaleOpen(collection: string) {
    const open = await readSaleOpen(collection);
    setSaleOpen(open);
    return open;
  }

  /**
   * Point the collection contract's contractURI() at the profile JSON, so
   * the square collection artwork and links show on BaseScan, OpenSea and
   * wallets — not only on PLUCO. Idempotent: reads the current value first.
   * Returns false (never throws for a rejected/failed step) so registry
   * registration can still proceed and Studio/recovery can retry.
   */
  async function ensureContractURI(record: PendingRegistration): Promise<boolean> {
    if (!provider || !account || !record.address || !record.metadataURI) return false;
    if (record.contractUriSet) return true;
    try {
      const current = (await provider.request({
        method: "eth_call",
        params: [{ to: record.address, data: CONTRACT_URI_INTERFACE.encodeFunctionData("contractURI") }, "latest"],
      })) as string;
      const [value] = CONTRACT_URI_INTERFACE.decodeFunctionResult("contractURI", current);
      if (String(value) === record.metadataURI) {
        upsertPending({ ...record, contractUriSet: true });
        return true;
      }
    } catch {
      // No contractURI() on this contract (launched before contract
      // metadata): the registry metadataURI still serves PLUCO.
      return false;
    }
    try {
      setStatus("Confirm setting the collection artwork onchain (contractURI) in your wallet…");
      const hash = await sendTx({
        to: record.address,
        data: CONTRACT_URI_INTERFACE.encodeFunctionData("setContractURI", [record.metadataURI]),
      });
      setStatus("Collection artwork submitted onchain. Waiting for Base confirmation…");
      const receipt = await waitFor(hash);
      if (!receipt || receipt.status !== "0x1") return false;
      upsertPending({ ...record, contractUriSet: true });
      return true;
    } catch {
      return false;
    }
  }

  /** Idempotent registration: checks the registry before sending anything. */
  async function registerCollection(record: PendingRegistration): Promise<boolean> {
    if (!provider || !account) throw new Error("Connect the wallet that deployed this collection before registering it.");
    if (record.owner && account.toLowerCase() !== record.owner.toLowerCase()) {
      throw new Error("This collection was deployed by " + short(record.owner) + ". Connect that wallet to register it.");
    }
    const activeRegistry = registryAddress || (await loadChainConfig()).registry;
    if (!activeRegistry) throw new Error("The registry address is not configured, so registration cannot be sent yet. The deployed collection is saved below for recovery.");
    await switchChain(chainId);
    const check = async (fn: "isRegistered" | "isActive") => {
      const result = (await provider.request({
        method: "eth_call",
        params: [{ to: activeRegistry, data: REGISTRY_INTERFACE.encodeFunctionData(fn, [record.address]) }, "latest"],
      })) as string;
      return Boolean(REGISTRY_INTERFACE.decodeFunctionResult(fn, result)[0]);
    };
    if (await check("isRegistered")) {
      const active = await check("isActive").catch(() => null);
      if (active === null) {
        setStatus("This collection is registered, but whether it is active could not be read from Base. The recovery record is kept — refresh or check Creator Studio before acting.");
        return false;
      }
      if (active) {
        const uriSet = await ensureContractURI(record);
        if (uriSet || !record.metadataURI) removePending(record);
        else upsertPending({ ...record, registered: true, contractUriSet: false });
        setRegistrationComplete(true);
        recordLaunched(record.address, record.owner, launchFingerprint({
          name: record.name, symbol: record.summary.symbol, supply: record.summary.supply,
          price: record.summary.price, perWallet: record.summary.perWallet, feeBps: record.summary.feeBps,
          treasury: record.summary.treasury, royaltyReceiver: record.summary.royaltyReceiver, category: record.category,
        }));
        setStatus(uriSet || !record.metadataURI
          ? "This collection is already registered and active in PLUCO’s public directory — nothing was sent again."
          : "This collection is registered and active. Setting its artwork onchain (contractURI) did not complete — use the recovery button below or Creator Studio to retry; the artwork already shows on PLUCO.");
        router.push("/collections/" + record.address + "/");
        return true;
      }
      // Registered but delisted: keep the record (marked delisted) so the
      // recovery banner and the deployed panel tell the same story.
      upsertPending({ ...record, delisted: true });
      setRegistrationComplete(false);
      setStatus("This collection is already registered but currently delisted, so it is hidden from discovery. Relist it in Creator Studio; registering again would revert.");
      return false;
    }
    // Artwork onchain first; a failure here never blocks registration.
    const uriSet = await ensureContractURI(record);
    setStatus("Confirm the registry registration in your wallet…");
    const registrationData = REGISTRY_INTERFACE.encodeFunctionData("register", [record.address, record.name, record.category, record.metadataURI]);
    const registerHash = await sendTx({ to: activeRegistry, data: registrationData });
    setRegistrationHash(registerHash);
    setStatus("Registration submitted. Waiting for Base confirmation…");
    const receipt = await waitFor(registerHash);
    if (!receipt) {
      setStatus("Registry registration is still pending. Verify the registration transaction before retrying — the recovery record below is kept either way.");
      return false;
    }
    if (receipt.status !== "0x1") {
      setStatus("Registry registration reverted. The collection itself is deployed and saved below — use “Register this collection” to retry; it checks the registry first so it cannot double-register.");
      return false;
    }
    if (uriSet || !record.metadataURI) removePending(record);
    else upsertPending({ ...record, registered: true, contractUriSet: false });
    setRegistrationComplete(true);
    recordLaunched(record.address, record.owner, launchFingerprint({
      name: record.name, symbol: record.summary.symbol, supply: record.summary.supply,
      price: record.summary.price, perWallet: record.summary.perWallet, feeBps: record.summary.feeBps,
      treasury: record.summary.treasury, royaltyReceiver: record.summary.royaltyReceiver, category: record.category,
    }));
    setStatus(uriSet || !record.metadataURI
      ? "Collection deployed and registered on Base, with its artwork set onchain. Opening your collection…"
      : "Collection deployed and registered on Base. Setting its artwork onchain (contractURI) did not complete — retry from Creator Studio; the artwork already shows on PLUCO. Opening your collection…");
    router.push("/collections/" + record.address + "/");
    return true;
  }

  async function retryRegistration(record: PendingRegistration | null = pending) {
    if (!record || !record.address || registering || busy || busyRef.current) return;
    busyRef.current = true;
    setRegistering(true);
    try {
      if (record.registered && !record.contractUriSet) {
        await switchChain(chainId);
        const uriSet = await ensureContractURI(record);
        if (uriSet) {
          removePending(record);
          setStatus("Collection artwork is now set onchain (contractURI) — it will show on BaseScan, OpenSea and wallets.");
        } else {
          setStatus("Setting the artwork onchain did not complete. The collection stays registered and its artwork shows on PLUCO; retry here or from Creator Studio.");
        }
        await refreshSaleOpen(record.address);
        return;
      }
      await registerCollection(record);
      await refreshSaleOpen(record.address);
    } catch (error) {
      setStatus(classifyTxError(error).kind === "rejected"
        ? "Registration was rejected in your wallet. The deployed collection is saved below — nothing is lost; use “Register this collection” when ready."
        : (error instanceof Error ? error.message : "Registration failed.") + " The deployed collection is saved below for recovery.");
    } finally {
      busyRef.current = false;
      setRegistering(false);
    }
  }

  // Auto-check pending deploy receipts on load / wallet connect: resolve the
  // contract address from the receipt, then register when the owner wallet
  // is connected. Read-only receipt check needs no wallet.
  useEffect(() => {
    const pendingDeploys = pendingList.filter((r) => !r.address && r.deployTx);
    for (const record of pendingDeploys) {
      const key = record.deployTx.toLowerCase() + ":" + (account?.toLowerCase() ?? "anon");
      if (autoCheckedDeploy.current.has(key)) continue;
      autoCheckedDeploy.current.add(key);
      void (async () => {
        try {
          const receipt = await getBaseProvider().getTransactionReceipt(record.deployTx);
          if (!receipt) {
            setStatus("Checking your earlier deployment (" + record.deployTx.slice(0, 10) + "…): still pending on Base. Do not redeploy the same form.");
            return;
          }
          if (receipt.status !== 1) {
            removePending(record);
            setStatus("Your earlier deployment transaction reverted, so nothing was deployed and the form can be deployed again.");
            return;
          }
          const deployed = receipt.contractAddress || "";
          if (!deployed || !isAddress(deployed)) {
            setStatus("Your earlier deployment confirmed but returned no contract address. Open the transaction on BaseScan to retrieve it, then register from Creator Studio.");
            return;
          }
          const resolved: PendingRegistration = { ...record, address: deployed };
          removePending(record);
          upsertPending(resolved);
          setAddress(deployed);
          setTxHash(record.deployTx);
          if (account && provider && account.toLowerCase() === record.owner.toLowerCase()) {
            setStatus("Earlier deployment confirmed at " + deployed + ". Registering it in PLUCO now — confirm in your wallet.");
            await retryRegistration(resolved);
          } else {
            setStatus("Earlier deployment confirmed at " + deployed + ". Connect the deploying wallet (" + short(record.owner) + ") and use “Register this collection” below to finish — do not redeploy.");
          }
        } catch {
          autoCheckedDeploy.current.delete(key);
        }
      })();
    }
    // retryRegistration/removePending/upsertPending are stable enough for this guard.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingList, account, provider]);

  function formMatchesPending(record: PendingRegistration): boolean {
    // Same normalized fingerprint as the launched-collection guard, so
    // reformatting a number cannot evade either duplicate check.
    return currentFingerprint === launchFingerprint({
      name: record.name,
      symbol: record.summary.symbol,
      supply: record.summary.supply,
      price: record.summary.price,
      perWallet: record.summary.perWallet,
      feeBps: record.summary.feeBps,
      treasury: record.summary.treasury,
      royaltyReceiver: record.summary.royaltyReceiver,
      category: record.category,
    });
  }

  async function deploy() {
    if (busyRef.current) return;
    setStatus("");
    if (!artifact) {
      setStatus(artifactError || "The collection contract is still loading. Wait a moment, then try again.");
      return;
    }
    if (!account || !provider) {
      setStatus("Connect a wallet to deploy your collection.");
      return;
    }
    if (launchedMatch) {
      setStatus("This exact collection already launched at " + launchedMatch.address + ". Deploying the unchanged form would create a duplicate — change the form to deploy another, different collection.");
      return;
    }
    const duplicate = pendingList.find(
      (record) => record.owner.toLowerCase() === account.toLowerCase() && formMatchesPending(record)
    );
    if (duplicate) {
      setStatus(duplicate.address
        ? "A collection with exactly these settings is already deployed at " + duplicate.address + " but not yet registered. Redeploying would create a duplicate — register that collection below instead, or change the form if you really want a second, different collection."
        : "A deployment with exactly these settings is already pending (tx " + duplicate.deployTx.slice(0, 10) + "…). Wait for it to confirm or fail before deploying again — a second deploy would create a duplicate collection.");
      return;
    }
    const supplyNum = Number(supply);
    const perWalletNum = Number(perWallet);
    const fee = Number(feeBps);
    if (!name.trim() || !symbol.trim()) return setStatus("Give the collection a name and a symbol.");
    if (!profile.logoFile && !profile.coverImage)
      return setStatus("Add the collection artwork (1:1) — the square icon shown on Base, OpenSea and wallets, separate from each token's artwork. Launch cannot proceed without it.");
    if (!/^\d+$/.test(supply) || !Number.isInteger(supplyNum) || supplyNum < 1 || supplyNum > 200)
      return setStatus("Supply must be a whole number between 1 and 200.");
    if (!/^\d+$/.test(perWallet) || !Number.isInteger(perWalletNum) || perWalletNum < 0 || perWalletNum > supplyNum) return setStatus("Per-wallet limit must be a whole number between 0 and the supply (0 = no per-wallet limit).");
    if (!isAddress(royaltyAddress) || royaltyAddress.toLowerCase() === ZERO_ADDRESS) return setStatus("Royalty receiver must be a valid non-zero address — the zero address would burn every royalty.");
    if (!isAddress(treasury) || treasury.toLowerCase() === ZERO_ADDRESS) return setStatus("Treasury must be a valid non-zero address — mint fees sent to the zero address are burned.");
    if (fee !== 250 || treasury.toLowerCase() !== TREASURY_DEFAULT.toLowerCase()) return setStatus("The PLUCO mint fee is fixed and cannot be changed.");
    let priceWei: bigint;
    try {
      priceWei = parseEth(price);
    } catch (error) {
      return setStatus(error instanceof Error ? error.message : "Enter a valid ETH price.");
    }
    // Price sanity: free or >1 ETH mints are usually a typo (extra zero,
    // wei pasted as ETH) and price is fixed at deploy — require an
    // explicit acknowledgement of the exact price.
    const priceKey = priceWei.toString();
    if ((priceWei === BigInt(0) || priceWei > BigInt(1_000_000_000_000_000_000)) && priceAck !== priceKey) {
      return setStatus("Mint price is exactly " + formatEthExact(priceWei) + " ETH, fixed at deploy. Tick the price confirmation below if that is really intended — nothing was sent.");
    }
    // Treasury/royalty contract-code warning: fees/royalties sent to a
    // contract that cannot receive/withdraw them can be stuck forever.
    const ackKey = treasury.toLowerCase() + ":" + royaltyAddress.toLowerCase();
    // Acquire the guard before the first await so a double-click during
    // the contract-code check cannot start a second deploy.
    busyRef.current = true;
    if (contractAck !== ackKey) {
      try {
        const read = getBaseProvider();
        const [treasuryCode, royaltyCode] = await Promise.all([
          withTimeout(read.getCode(treasury), 10_000, "code read timed out"),
          withTimeout(read.getCode(royaltyAddress), 10_000, "code read timed out"),
        ]);
        const warnings = [
          treasuryCode !== "0x" ? "Treasury " + treasury + " is a contract address — mint fees paid there may be stuck if it cannot receive or withdraw ETH." : "",
          royaltyCode !== "0x" ? "Royalty receiver " + royaltyAddress + " is a contract address — royalties credited there may be stuck if it cannot withdraw." : "",
        ].filter(Boolean);
        if (warnings.length) {
          busyRef.current = false;
          setContractWarning(warnings.join(" "));
          return setStatus(warnings.join(" ") + " Tick the acknowledgement below to deploy anyway — nothing was sent.");
        }
        setContractWarning("");
      } catch {
        busyRef.current = false;
        setContractWarning("Whether the treasury and royalty receiver are contract addresses could not be read from Base, so it is unknown — not assumed safe.");
        return setStatus("Whether the treasury and royalty receiver are contract addresses could not be read from Base. Tick the acknowledgement below to deploy anyway — nothing was sent.");
      }
    }

    setBusy(true);
    setTxHash("");
    setRegistrationHash("");
    setRegistrationComplete(false);
    try {
      // Preflight before anything is uploaded or signed: connected, on Base,
      // and holding some ETH for gas.
      if (!onBase) {
        setStatus("Switching your wallet to " + net.name + "…");
        await switchChain(chainId);
      }
      const liveChain = (await provider.request({ method: "eth_chainId" })) as string;
      if (parseInt(liveChain, 16) !== BASE_MAINNET) {
        throw new Error("Your wallet is not on Base mainnet (chain 8453). Switch networks in your wallet, then deploy — nothing was sent.");
      }
      const balanceHex = (await provider.request({ method: "eth_getBalance", params: [account, "latest"] })) as string;
      if (BigInt(balanceHex) <= BigInt(0)) {
        throw new Error("This wallet holds 0 ETH on Base, so it cannot pay deployment gas. Fund it on Base first — nothing was sent.");
      }
      let profileUri = metadataUri;
      // Published image URLs from the first publish, reused on the
      // post-deploy republish so artwork/banner upload once, not twice.
      let publishedImages: { coverImage: string | null; bannerImage: string | null } | null = null;
      if (!profileUri) {
        setStatus("Publishing collection artwork, banner and links…");
        const published = await publishCollectionProfileDetailed(name.trim(), profile);
        profileUri = published.uri;
        publishedImages = { coverImage: published.coverImage, bannerImage: published.bannerImage };
        setMetadataUri(profileUri);
      }
      setStatus("Confirm the deployment in your wallet…");
      const originalsInterface = new Interface(artifact.abi);
      const constructorData = originalsInterface.encodeDeploy([
        name.trim(),
        symbol.trim().toUpperCase(),
        BigInt(supplyNum),
        priceWei,
        BigInt(perWalletNum),
        account,
        royaltyAddress,
        treasury,
        BigInt(fee),
      ]);
      const data = artifact.bytecode + constructorData.slice(2);
      // Simulate the deployment and check estimated gas cost against the
      // live balance before asking for a signature.
      const [gasHex, gasPriceHex, liveBalanceHex] = await Promise.all([
        provider.request({ method: "eth_estimateGas", params: [{ from: account, data }] }) as Promise<string>,
        provider.request({ method: "eth_gasPrice" }) as Promise<string>,
        provider.request({ method: "eth_getBalance", params: [account, "latest"] }) as Promise<string>,
      ]);
      const gasCost = BigInt(gasHex) * BigInt(gasPriceHex);
      if (BigInt(liveBalanceHex) < gasCost) {
        throw new Error("Estimated deployment gas is about " + formatEthExact(gasCost) + " ETH but this wallet holds " + formatEthExact(BigInt(liveBalanceHex)) + " ETH on Base. Fund it first — nothing was sent.");
      }
      const hash = await sendTx({ data });
      setTxHash(hash);
      // Persist the deploy hash immediately, before waiting: a closed tab
      // or timed-out receipt must not orphan the deployment.
      const pendingRecord: PendingRegistration = {
        address: "",
        name: name.trim(),
        category,
        metadataURI: profileUri,
        owner: account,
        deployTx: hash,
        createdAt: Date.now(),
        summary: {
          symbol: symbol.trim().toUpperCase(),
          supply,
          price,
          perWallet,
          feeBps,
          treasury,
          royaltyReceiver: royaltyAddress,
        },
      };
      upsertPending(pendingRecord);
      setStatus("Deploying — waiting for the block…");
      const receipt = await waitFor(hash);
      if (!receipt) {
        setStatus("Deployment still pending. It is saved below with its transaction hash; do not redeploy the same form until you know whether it confirmed — a second deploy would create a duplicate collection.");
        return;
      }
      if (receipt.status !== "0x1") {
        removePending(pendingRecord);
        setStatus("The deployment reverted. Nothing was deployed and no gas beyond the failed attempt was spent.");
        return;
      }
      const deployed = receipt.contractAddress || "";
      if (!deployed || !isAddress(deployed)) {
        setStatus("The deployment confirmed, but the wallet did not return a contract address. The deploy transaction is saved below — open it on BaseScan to retrieve the address, then register it from Creator Studio.");
        return;
      }
      setAddress(deployed);
      // The collection address is known now, so republish the profile with
      // external_link pointing at its PLUCO page; that JSON becomes both
      // contractURI and the registry metadataURI. If republishing fails,
      // the pre-deploy profile URI is used instead — never a fake link.
      try {
        setStatus("Publishing collection artwork with its PLUCO page link…");
        const linked = await publishCollectionProfileDetailed(
          name.trim(),
          publishedImages
            ? { ...profile, logoFile: null, bannerFile: null, coverImage: publishedImages.coverImage, bannerImage: publishedImages.bannerImage }
            : profile,
          collectionPageUrl(deployed),
        );
        const linkedUri = linked.uri;
        profileUri = linkedUri;
        setMetadataUri(linkedUri);
      } catch {
        // Keep the earlier profile URI; registration still proceeds.
      }
      // Persist recovery BEFORE the separate registration transaction, so a
      // rejection or closed tab can never orphan the deployed collection.
      const record: PendingRegistration = { ...pendingRecord, address: deployed, metadataURI: profileUri };
      removePending(pendingRecord);
      upsertPending(record);
      await refreshSaleOpen(deployed);
      setStatus("Collection deployed. Confirm the separate registry registration in your wallet…");
      try {
        await registerCollection(record);
      } catch (error) {
        setStatus(classifyTxError(error).kind === "rejected"
          ? "Collection deployed at " + deployed + ", but registration was rejected in your wallet. It is saved below — use “Register this collection” to finish; do not redeploy."
          : "Collection deployed at " + deployed + ", but registration did not complete: " + (error instanceof Error ? error.message : "unknown error") + " It is saved below — use “Register this collection” to retry.");
      }
    } catch (error) {
      setStatus(classifyTxError(error).kind === "rejected" ? "Deployment was rejected in your wallet. Nothing was deployed." : error instanceof Error ? error.message : "Deployment failed.");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function toggleSale(open: boolean) {
    if (busyRef.current) return;
    if (saleOpen === null && address) {
      setBusy(true);
      const current = await refreshSaleOpen(address);
      setBusy(false);
      setStatus(current === null
        ? "The sale state could not be read from the contract. Check your connection and try again before changing it."
        : "Sale is currently " + (current ? "open" : "closed") + " (read from the contract).");
      return;
    }
    if (!provider || !account || !address) {
      setStatus("Reconnect the wallet that deployed this collection before changing the sale.");
      return;
    }
    busyRef.current = true;
    setBusy(true);
    try {
      await switchChain(chainId);
      if (!artifact) throw new Error("The collection ABI is unavailable. Reload before changing the sale.");
      const data = new Interface(artifact.abi).encodeFunctionData("setSaleOpen", [open]);
      const hash = await sendTx({ to: address, data });
      setStatus((open ? "Opening" : "Closing") + " the sale — transaction " + hash.slice(0, 10) + "…");
      const receipt = await waitFor(hash);
      if (!receipt) {
        setStatus("Transaction is still pending or receipt timed out. Verify it on the explorer before assuming the sale state changed.");
        return;
      }
      if (receipt.status !== "0x1") {
        setStatus("The sale-state transaction failed onchain. The sale state was not updated.");
        return;
      }
      const confirmed = await refreshSaleOpen(address);
      setStatus(confirmed === null
        ? "The sale-state transaction confirmed, but the new state could not be read back. Refresh before assuming the sale is " + (open ? "open" : "closed") + "."
        : confirmed
          ? "Sale is open (read from the contract). The mint page will take payments now."
          : "Sale is closed (read from the contract).");
    } catch (error) {
      setStatus(classifyTxError(error).kind === "rejected" ? "Sale change rejected in your wallet. Nothing was sent." : error instanceof Error ? error.message : "Could not change the sale state.");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  return (
    <main>
      <PageHero
        eyebrow="Launch"
        title="Launch a collection."
        body="Deploy a collection from your wallet, register it in PLUCO’s public directory, then create pieces in that collection. Deployment and registration are separate onchain transactions on Base; no server-side private key is involved."
      />

      <section className="wrap py-16">
        <div className="grid gap-px border border-line bg-paper/[.06] lg:grid-cols-[1.05fr_.95fr]">
          <div className="bg-surface p-8">
            <p className="eyebrow">Collection</p>
            {pendingList.map((record) => (
              <div key={pendingKey(record)} role="alert" className="mt-5 border border-line bg-ink/40 p-4">
                <p className="flex items-center gap-1.5 text-sm font-medium text-paper"><TriangleAlert size={15} aria-hidden="true" />{record.address ? (record.delisted ? "Registered but delisted collection" : record.registered ? "Collection artwork not yet set onchain" : "Registration pending for a deployed collection") : "Deployment transaction pending"}</p>
                <p className="mt-2 text-xs leading-5 text-body">
                  “{record.name}” ({record.summary.symbol}) · supply {record.summary.supply} · {record.summary.price} ETH ·
                  per-wallet {record.summary.perWallet === "0" ? "no limit" : record.summary.perWallet} · deployed by {short(record.owner)}.
                </p>
                <p className="mt-1 break-all font-mono text-[11px] text-faint">{record.address || "deploy tx " + record.deployTx}</p>
                <p className="mt-2 text-xs leading-5 text-faint">
                  {record.address
                    ? record.delisted
                      ? "This collection is registered but delisted, so it is hidden from discovery. Relist it in Creator Studio — registering again would revert."
                      : record.registered
                        ? "This collection is registered and its artwork shows on PLUCO, but contractURI was not set on the collection contract yet, so BaseScan, OpenSea and wallets may not show the icon. Retry below — no redeploy needed."
                        : "This collection is already on Base but not confirmed in PLUCO’s public directory. Registering checks the registry first, so it cannot double-register. Do not redeploy the same form — that would create a duplicate."
                    : "The deployment transaction was sent and saved here. Do not redeploy the same form until it confirms or fails — a second deploy would create a duplicate. Check the transaction on BaseScan; once it confirms, register the collection from Creator Studio if this page does not pick it up."}
                  {account && record.owner && account.toLowerCase() !== record.owner.toLowerCase()
                    ? " Connect the deploying wallet (" + short(record.owner) + ") to register it."
                    : ""}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {record.address && !record.delisted ? (
                    <button type="button" onClick={() => void retryRegistration(record)} disabled={registering || busy || !account}
                      className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-full bg-paper px-4 py-2.5 text-xs font-semibold text-ink disabled:opacity-50">
                      {registering ? <Loader2 size={13} className="animate-spin" aria-hidden="true" /> : <Rocket size={13} aria-hidden="true" />}
                      {registering ? "Working…" : record.registered ? "Set artwork onchain" : "Register this collection"}
                    </button>
                  ) : null}
                  <button type="button" disabled={registering || busy}
                    onClick={() => { removePending(record); setStatus("Recovery record forgotten on this device. The collection contract itself is unchanged and can still be registered from Creator Studio."); }}
                    className="btn-secondary text-xs disabled:opacity-50">
                    Forget this recovery record
                  </button>
                </div>
                {!account && record.address && !record.delisted ? <p className="mt-2 text-[11px] text-faint">Connect the deploying wallet to register.</p> : null}
              </div>
            ))}
            <fieldset disabled={busy || registering} className="min-w-0">

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs text-body">Name</span>
                <input
                  id="launch-name"
                  aria-invalid={/name and a symbol/i.test(status) || undefined}
                  aria-describedby={/name and a symbol/i.test(status) ? "launch-status" : undefined}
                  value={name}
                  placeholder="e.g. My Originals"
                  maxLength={100}
                  onChange={(e) => { setName(e.target.value); setMetadataUri(""); }}
                  className="focus-ring mt-2 w-full rounded-lg border border-line bg-ink px-3 py-2 text-sm text-paper min-h-11"
                />
              </label>
              <label className="block">
                <span className="text-xs text-body">Symbol</span>
                <input
                  id="launch-symbol"
                  aria-invalid={/name and a symbol/i.test(status) || undefined}
                  aria-describedby={/name and a symbol/i.test(status) ? "launch-status" : undefined}
                  value={symbol}
                  placeholder="e.g. ORIG"
                  maxLength={12}
                  onChange={(e) => setSymbol(e.target.value)}
                  className="focus-ring mt-2 w-full rounded-lg border border-line bg-ink px-3 py-2 text-sm text-paper min-h-11"
                />
              </label>
              <label className="block">
                <span className="text-xs text-body">Category</span>
                <select
                  value={category}
                  onChange={(e) => { if (isCollectionCategory(e.target.value)) setCategory(e.target.value); setMetadataUri(""); }}
                  className="focus-ring mt-2 w-full rounded-lg border border-line bg-ink px-3 py-2 text-sm text-paper min-h-11"
                >
                  {CATEGORIES.map((row) => <option key={row} value={row}>{row}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="text-xs text-body">Blockchain</span>
                <input
                  value="Base"
                  disabled
                  aria-label="Blockchain: Base"
                  className="mt-2 min-h-11 w-full rounded-lg border border-line bg-surface-2 px-3 py-2 text-sm text-mute"
                />
              </label>
              <label className="block">
                <span className="text-xs text-body">Supply <span className="text-faint">(1–200)</span></span>
                <input
                  id="launch-supply"
                  aria-invalid={/^Supply must/i.test(status) || undefined}
                  aria-describedby={/^Supply must/i.test(status) ? "launch-status" : undefined}
                  value={supply}
                  onChange={(e) => setSupply(e.target.value)}
                  inputMode="numeric"
                  className="focus-ring mt-2 w-full rounded-lg border border-line bg-ink px-3 py-2 text-sm text-paper min-h-11"
                />
              </label>
              <label className="block">
                <span className="text-xs text-body">Price (ETH)</span>
                <input
                  id="launch-price"
                  aria-invalid={/valid ETH price|mint price is exactly/i.test(status) || undefined}
                  aria-describedby={/valid ETH price|mint price is exactly/i.test(status) ? "launch-status" : undefined}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  inputMode="decimal"
                  className="focus-ring mt-2 w-full rounded-lg border border-line bg-ink px-3 py-2 text-sm text-paper min-h-11"
                />
              </label>
              <label className="block">
                <span className="text-xs text-body">Max per wallet <span className="text-faint">(0 = no per-wallet limit)</span></span>
                <input
                  id="launch-per-wallet"
                  aria-invalid={/^Per-wallet limit/i.test(status) || undefined}
                  aria-describedby={/^Per-wallet limit/i.test(status) ? "launch-status" : undefined}
                  value={perWallet}
                  onChange={(e) => setPerWallet(e.target.value)}
                  inputMode="numeric"
                  className="focus-ring mt-2 w-full rounded-lg border border-line bg-ink px-3 py-2 text-sm text-paper min-h-11"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs text-body">Royalty receiver <span className="text-faint">(initial royalty 7.5%; empty = your wallet)</span></span>
                <input
                  id="launch-royalty"
                  aria-invalid={/^Royalty receiver/i.test(status) || undefined}
                  aria-describedby={/^Royalty receiver/i.test(status) ? "launch-status" : undefined}
                  value={royalty}
                  onChange={(e) => setRoyalty(e.target.value)}
                  placeholder={account ? "Leave empty to use your wallet (" + short(account) + ")" : "Leave empty to use your connected wallet"}
                  spellCheck={false}
                  className="focus-ring mt-2 w-full rounded-lg border border-line bg-ink px-3 py-2 font-mono text-xs text-paper min-h-11"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs text-body">Treasury (PLUCO mint fees go here, fixed)</span>
                <input
                  value={TREASURY_DEFAULT}
                  readOnly
                  aria-readonly="true"
                  spellCheck={false}
                  className="focus-ring mt-2 w-full rounded-lg border border-line bg-ink px-3 py-2 font-mono text-xs text-paper min-h-11"
                />
                <span className="mt-2 block text-[11px] text-faint">PLUCO default treasury ({short(TREASURY_DEFAULT)}), fixed — not editable and never restored from saved form state.</span>
              </label>
            </div>

            <div className="mt-8 border-t border-line pt-6">
              <p className="eyebrow">Collection profile</p>
              <p className="mt-2 text-xs leading-5 text-faint">
                The square collection artwork (1:1) is required: it is the collection icon on
                Base, OpenSea and wallets, set onchain as contractURI at launch — separate from
                the wide banner and from each token&apos;s own artwork. Description and links are
                published in the same standard metadata; you can edit them later in Creator
                Studio. Uploads need a signed-in PLUCO account.
              </p>
              <div className="mt-4">
                <CollectionProfileFields value={profile} artworkRequired onChange={(next) => { setProfile(next); setMetadataUri(""); }} />
              </div>
            </div>

            <p className="mt-6 text-xs leading-6 text-faint">
              Form text is saved on this device as you type (artwork files cannot be saved — re-attach them after a reload).
              Deploys to Base mainnet (chain 8453). Mainnet gas is real ETH, so check the
              price and royalty below before you sign. Royalty starts at 7.5% to the receiver
              above and can be changed later in Creator Studio.
            </p>

            {(() => {
              let wei: bigint | null = null;
              try { wei = parseEth(price); } catch { wei = null; }
              return wei !== null && (wei === BigInt(0) || wei > BigInt(1_000_000_000_000_000_000)) ? (
                <label className="mt-4 flex min-h-11 items-start gap-2 border border-line bg-ink/40 p-3 text-[12px] leading-5 text-gold">
                  <input type="checkbox" disabled={busy} className="mt-1" checked={priceAck === wei.toString()}
                    onChange={(event) => setPriceAck(event.target.checked ? wei!.toString() : "")} />
                  <span>Mint price is exactly {formatEthExact(wei)} ETH and is fixed at deploy. I confirm this is intended.</span>
                </label>
              ) : null;
            })()}
            {contractWarning ? (
              <label className="mt-4 flex min-h-11 items-start gap-2 border border-line bg-ink/40 p-3 text-[12px] leading-5 text-gold">
                <input type="checkbox" disabled={busy} className="mt-1"
                  checked={contractAck === treasury.toLowerCase() + ":" + royaltyAddress.toLowerCase()}
                  onChange={(event) => setContractAck(event.target.checked ? treasury.toLowerCase() + ":" + royaltyAddress.toLowerCase() : "")} />
                <span>{contractWarning} I accept this and want to deploy with these addresses.</span>
              </label>
            ) : null}
            {artifactError ? (
              <div className="mt-6">
                <p role="alert" className="text-sm leading-6 text-gold">{artifactError}</p>
                <button
                  type="button"
                  onClick={() => setArtifactNonce((value) => value + 1)}
                  className="btn-secondary mt-3"
                >
                  <RefreshCw size={13} aria-hidden="true" /> Retry loading contract
                </button>
              </div>
            ) : null}
            {account ? (
              <button
                type="button"
                onClick={() => void deploy()}
                disabled={busy || !artifact || Boolean(launchedMatch)}
                className="focus-ring mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-paper px-6 py-4 text-sm font-semibold text-ink disabled:opacity-50"
              >
                {busy
                  ? <><Loader2 size={15} className="animate-spin" aria-hidden="true" /> Waiting for your wallet…</>
                  : !artifact
                    ? <><Loader2 size={15} className="animate-spin" aria-hidden="true" /> Loading contract…</>
                    : launchedMatch
                      ? <><Rocket size={15} aria-hidden="true" /> Already launched — change the form to deploy another, different collection</>
                      : address
                        ? <><Rocket size={15} aria-hidden="true" /> Deploy another, different collection on {net.name}</>
                        : <><Rocket size={15} aria-hidden="true" /> Deploy collection on {net.name}</>}
              </button>
            ) : (
              <div className="mt-6">
                <p className="mb-4 text-sm text-body">Connect a wallet to deploy your collection.</p>
                <WalletButtons />
              </div>
            )}

            </fieldset>
            {status ? <p id="launch-status" role={/must|give the|add the|valid|fixed at|already|duplicate|failed|rejected|reverted|did not|could not|connect|tick|acknowledgement|no contract address|delisted|still pending/i.test(status) ? "alert" : "status"} className="mt-4 text-sm leading-6 text-paper">{status}</p> : null}
            {account && walletError ? <p role="alert" className="mt-4 text-sm leading-6 text-gold">{walletError}</p> : null}
            {txHash ? (
              <a
                className="link-underline mt-3 inline-block text-[13px] text-body hover:text-paper"
                href={net.explorer + "/tx/" + txHash}
                target="_blank"
                rel="noreferrer"
              >
                <span className="inline-flex items-center gap-1">View transaction <ExternalLink size={12} aria-hidden="true" /></span>
              </a>
            ) : null}
          </div>

          <div className="bg-surface p-8">
            <p className="eyebrow">Preview</p>
            <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-ink/40">
              <div className="aspect-[16/6] bg-surface-2">
                {bannerPreview || profile.bannerImage ? (
                  <GatewayImg src={bannerPreview || profile.bannerImage || ""} alt="" className="size-full object-cover" />
                ) : null}
              </div>
              <div className="p-4 pt-0">
                <div className="relative z-10 -mt-7 mb-2 grid size-14 place-items-center overflow-hidden rounded-xl border-4 border-surface bg-surface-2 text-[16px] font-semibold uppercase text-paper">
                  {logoPreview || profile.coverImage ? (
                    <GatewayImg src={logoPreview || profile.coverImage || ""} alt="" className="size-full object-cover" />
                  ) : (name.trim() || "P").slice(0, 1)}
                </div>
                <p className="break-words text-[16px] font-semibold text-paper">{name.trim() || "Your collection"}</p>
                <p className="mt-0.5 text-[12px] text-faint">{category} · Base{symbol.trim() ? " · " + symbol.trim().toUpperCase() : ""}</p>
                {profile.description.trim() ? (
                  <p className="mt-2 line-clamp-2 text-[12.5px] leading-5 text-mute">{profile.description.trim()}</p>
                ) : null}
                <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-line pt-3 text-center">
                  <div><dt className="text-[10px] uppercase tracking-[.1em] text-faint">Supply</dt><dd className="num mt-1 text-[13px] font-semibold text-paper">{supply || "—"}</dd></div>
                  <div><dt className="text-[10px] uppercase tracking-[.1em] text-faint">Mint price</dt><dd className="num mt-1 text-[13px] font-semibold text-paper">{price || "—"} ETH</dd></div>
                  <div><dt className="text-[10px] uppercase tracking-[.1em] text-faint">Royalty (initial)</dt><dd className="num mt-1 text-[13px] font-semibold text-paper">7.5%</dd></div>
                  <div><dt className="text-[10px] uppercase tracking-[.1em] text-faint">Mint fee</dt><dd className="mt-1 text-[13px] font-semibold text-paper">Fixed</dd></div>
                  <div><dt className="text-[10px] uppercase tracking-[.1em] text-faint">Per wallet</dt><dd className="num mt-1 text-[13px] font-semibold text-paper">{perWallet === "0" ? "No limit" : perWallet || "—"}</dd></div>
                  <div><dt className="text-[10px] uppercase tracking-[.1em] text-faint">Sale at deploy</dt><dd className="num mt-1 text-[13px] font-semibold text-paper">{address ? (saleOpen === null ? "Unknown — check" : saleOpen ? "Open" : "Closed") : "Closed"}</dd></div>
                </dl>
                <dl className="mt-3 space-y-1.5 border-t border-line pt-3 text-[11px] leading-5">
                  <div className="flex justify-between gap-3"><dt className="text-faint">Treasury (mint fees)</dt><dd className="break-all font-mono text-body">{isAddress(treasury) ? treasury : treasury || "—"}{treasury.toLowerCase() === TREASURY_DEFAULT.toLowerCase() ? " (PLUCO default)" : ""}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-faint">Royalty receiver</dt><dd className="break-all font-mono text-body">{royaltyAddress || "your wallet"}</dd></div>
                </dl>
              </div>
            </div>
            <p className="eyebrow mt-8">What you get</p>
            <ul className="mt-6 grid gap-3 text-sm leading-6 text-body">
              <li>Each token is minted individually with its own metadata URI and artwork; supply is capped at the amount you choose (up to 200).</li>
              <li>The square collection artwork is set onchain (contractURI) at launch, so the collection shows its icon on BaseScan, OpenSea and wallets — not only on PLUCO.</li>
              <li>7.5% initial EIP-2981 royalty, credited to the receiver on PLUCO marketplace resales (withdraw from Studio); other venues may not honour it. Adjustable later in Studio.</li>
              <li>
                A fixed PLUCO mint fee on every primary mint, paid straight to the treasury above and not editable; the exact rate is in the Terms.
              </li>
              <li>Price and supply fixed at deploy, so nobody can move them mid-drop.</li>
              <li>Owner reserve: you can mint pieces to yourself without paying.</li>
            </ul>

            {address ? (
              <div className="mt-8 border-t border-line pt-6">
                <p className="eyebrow">Deployed</p>
                <p className="mt-3 break-all font-mono text-sm text-paper">{address}</p>
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[13px]">
                  <a
                    className="link-underline inline-flex min-h-11 items-center text-body hover:text-paper"
                    href={net.explorer + "/address/" + address}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span className="inline-flex items-center gap-1">Explorer <ExternalLink size={12} aria-hidden="true" /></span>
                  </a>
                  <button
                    type="button"
                    className="link-underline inline-flex min-h-11 items-center gap-1 text-body hover:text-paper disabled:opacity-50"
                    onClick={() => void toggleSale(saleOpen !== true)}
                    disabled={busy}
                  >
                    {saleOpen === null ? <RefreshCw size={12} aria-hidden="true" /> : saleOpen ? <Pause size={12} aria-hidden="true" /> : <Play size={12} aria-hidden="true" />}
                    {saleOpen === null ? "Check sale state" : saleOpen ? "Close the sale" : "Open the sale"}
                  </button>
                  <Link className="link-underline inline-flex min-h-11 items-center gap-1 text-paper hover:text-white" href={`/mint?collection=${address}`}>
                    <Plus size={12} aria-hidden="true" /> Create a piece in this collection
                  </Link>
                </div>
                {registrationHash ? (
                  <a className="link-underline mt-1 inline-flex min-h-11 items-center text-[11px] text-body" href={net.explorer + "/tx/" + registrationHash} target="_blank" rel="noreferrer">
                    <span className="inline-flex items-center gap-1">View registry registration <ExternalLink size={11} aria-hidden="true" /></span>
                  </a>
                ) : null}
                <p className="mt-3 text-[11px] leading-5 text-faint">
                  Sale state: {saleOpen === null ? "unknown (not read yet — use “Check sale state”)" : saleOpen ? "open" : "closed"}, read from the contract.
                </p>
                <p className="mt-2 text-[11px] leading-5 text-faint">
                  {registrationComplete
                    ? "The collection is registered on Base and available in PLUCO’s public directory. No site configuration edit or redeployment is required."
                    : pendingList.some((row) => row.address.toLowerCase() === address.toLowerCase() && row.delisted)
                      ? "The collection is registered but currently delisted, so it is hidden from discovery. Relist it in Creator Studio — registering again would revert."
                      : "The collection deployment is confirmed. Public directory registration is not yet confirmed; use the recovery banner to register it — do not redeploy."}
                </p>
                {pending && pending.address && pending.address.toLowerCase() === address.toLowerCase() && !pending.delisted ? (
                  <button type="button" onClick={() => void retryRegistration(pending)} disabled={registering || busy || !account}
                    className="focus-ring mt-3 inline-flex items-center gap-2 rounded-full bg-paper px-4 py-2.5 text-xs font-semibold text-ink disabled:opacity-50">
                    {registering ? <Loader2 size={13} className="animate-spin" aria-hidden="true" /> : <Rocket size={13} aria-hidden="true" />}
                    {registering ? "Registering…" : "Register this collection"}
                  </button>
                ) : null}
              </div>
            ) : (
              <p className="mt-8 text-xs leading-5 text-faint">
                Everything you deploy from this page goes live on Base mainnet. Double-check the
                price, royalty and treasury address before signing.
              </p>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
