"use client";

/**
 * Creator Studio, OpenSea-Studio-style: every collection this wallet
 * registered, with live stats (items, floor, listed, recent sales/volume),
 * create-item entry points, and per-collection settings — profile
 * (logo/banner/description/links via registry metadataURI), registry
 * visibility, primary sale state and EIP-2981 royalty.
 *
 * All writes are wallet transactions against the existing contracts;
 * unsupported calls fail honestly in the notice area.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { BrowserProvider, Contract, formatEther } from "ethers";
import { ArrowDownToLine, ArrowUpRight, Check, Circle, Copy, Eye, EyeOff, Images, Loader2, Pause, Play, Plus, RefreshCw, Save, Settings2, X } from "lucide-react";
import { useWallet } from "@/components/account/wallet-provider";
import { trackWalletActivity } from "@/lib/wallet/activity";
import { WalletButtons } from "@/components/account/wallet-buttons";
import { BASE_MAINNET, isAddress, loadChainConfig } from "@/lib/chain-config";
import { BASE_USDC_ADDRESS, formatPaymentAmount } from "@/lib/contracts";
import { getBaseProvider, waitForReceipt } from "@/lib/rpc";
import { ACTIVITY_STATS_NOTE, CATALOG_SCAN_NOTE } from "@/lib/market/collection-stats";
import { shortAddress, readAllRegistry } from "@/lib/onchain";
import { classifyCollection, loadUnknownLocks, storeUnknownLock, clearUnknownLock, PROCEEDS_CREDIT_NOTE, type CollectionCapabilities } from "@/components/creator/batch-c-core";
import { readCollectionMetadata, type CollectionMetadata } from "@/lib/collection-metadata";
import { classifyProbeFailure, probeCall } from "@/lib/market/probe-core";
import { useCatalog } from "@/lib/market/use-catalog";
import { useActivityStats, statsFor } from "@/lib/market/use-activity-stats";
import { compact, formatEth, formatEthExact } from "@/lib/market/format";
import { classifyTxError } from "@/lib/tx-errors";
import { humanTxError, profileSaveIssue } from "@/lib/creator-profile-save";
import { EthIcon } from "@/components/ui/eth-icon";
import { GatewayImg } from "@/components/ui/gateway-img";
import {
  CollectionProfileFields,
  EMPTY_PROFILE_FORM,
  profileFormHasContent,
  publishCollectionProfile,
  type CollectionProfileForm,
} from "@/components/creator/collection-profile-fields";
import { cn } from "@/lib/cn";
import { collectionPageUrl } from "@/lib/artwork";
import { checklistSummary, type ChecklistStep } from "@/lib/market/structure-core";
import { COLLECTION_CATEGORIES, allowedCollectionCategory } from "@/lib/collection-categories";

type StudioCollection = {
  address: string;
  name: string;
  symbol: string;
  category: string;
  metadataURI: string;
  /** Registry visibility; null = registry read failed (unknown, not active). */
  active: boolean | null;
  owner: string;
  minted: number | null;
  supply: number | null;
  price: string | null;
  saleOpen: boolean | null;
  royaltyPercent: number | null;
  royaltyReceiver: string | null;
  /** ETH held by the collection contract itself; null = read failed (unknown, not zero). */
  contractBalance: bigint | null;
  meta: CollectionMetadata | null;
  /** How this wallet relates: registered it, owns the contract, or both. */
  role: "registrant" | "owner" | "both";
  caps: CollectionCapabilities;
  /** V2 proceedsBalance / credits withdrawable by this wallet, when applicable. */
  proceedsBalance: bigint | null;
  collectionCredits: bigint | null;
};

const REGISTRY_ABI = [
  "function collectionsByArtist(address artist) view returns(address[])",
  "function get(address collection) view returns((address collection, address artist, string name, string category, string metadataURI, uint64 registeredAt, bool active))",
  "function setMetadataURI(address collection, string metadataURI)",
  "function setActive(address collection, bool active)",
  "function register(address collection, string name, string category, string metadataURI) returns (bool)",
  "function isRegistered(address collection) view returns (bool)",
  "function isActive(address collection) view returns (bool)",
];
const COLLECTION_PROBE = [
  "function proceedsBalance() view returns(uint256)",
  "function credits(address account) view returns(uint256)",
  "function feeBps() view returns(uint96)",
];
const COLLECTION_READ = [
  "function owner() view returns(address)",
  "function name() view returns(string)",
  "function symbol() view returns(string)",
  "function totalMinted() view returns(uint256)",
  "function totalSupply() view returns(uint256)",
  "function maxSupply() view returns(uint256)",
  "function MAX_SUPPLY() view returns(uint256)",
  "function mintPrice() view returns(uint256)",
  "function saleOpen() view returns(bool)",
  "function royaltyInfo(uint256 tokenId, uint256 salePrice) view returns(address receiver, uint256 amount)",
  "function supportsInterface(bytes4 interfaceId) view returns(bool)",
];
const COLLECTION_WRITE = [
  "function setSaleOpen(bool open)",
  "function setDefaultRoyalty(address receiver, uint96 feeNumerator)",
  "function withdraw(address to)",
  "function withdraw()",
  "function withdrawProceeds(address recipient)",
  "function contractURI() view returns (string)",
  "function setContractURI(string uri)",
];
const MARKET_READ = ["function credits(address account) view returns(uint256)", "function tokenCredits(address paymentToken, address account) view returns(uint256)", "function withdraw()", "function withdraw(address paymentToken)"];

function persistStudioLock(hash: string, label: string) {
  storeUnknownLock({ hash, action: label, scope: "studio" });
}

function errorMessage(error: unknown, fallback: string): string {
  if (classifyTxError(error).kind === "rejected") return "Transaction cancelled in wallet. Nothing was sent.";
  return humanTxError(error, fallback);
}

export function CreatorStudio() {
  const { account, provider, switchChain, onBase } = useWallet();
  const { catalog, error: catalogError } = useCatalog();
  const activityStats = useActivityStats();
  const [collections, setCollections] = useState<StudioCollection[]>([]);
  // Marketplace credits per contract; null = read failed (unknown, never shown as 0).
  const [credits, setCredits] = useState<{ current: bigint | null; legacy: bigint | null; legacyAddress: string | null; usdc: bigint | null; usdcAddress: string | null }>({
    current: null,
    legacy: null,
    legacyAddress: null,
    usdc: null,
    usdcAddress: null,
  });
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const busyRef = useRef(false);
  const withdrawAmount = useRef<bigint | null>(null);
  const [notice, setNotice] = useState("");
  const [txHash, setTxHash] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [profileForm, setProfileForm] = useState<CollectionProfileForm>(EMPTY_PROFILE_FORM);
  const [royaltyInput, setRoyaltyInput] = useState("");
  const [royaltyReceiver, setRoyaltyReceiver] = useState("");
  // Confirmation is bound to the exact change it approved: collection +
  // current onchain receiver + new receiver. A tick for one receiver (or
  // against a since-changed current receiver) never approves another.
  const [royaltyReceiverConfirmedFor, setRoyaltyReceiverConfirmedFor] = useState("");
  const [confirmDelist, setConfirmDelist] = useState<string | null>(null);
  const [importAddress, setImportAddress] = useState("");
  const [importName, setImportName] = useState("");
  const [importCategory, setImportCategory] = useState("Digital Art");
  const [importProfile, setImportProfile] = useState<CollectionProfileForm>(EMPTY_PROFILE_FORM);
  const [copiedShare, setCopiedShare] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<string | null>(null);
  const [profileRetry, setProfileRetry] = useState<{ address: string; uri: string } | null>(null);
  const [unknownLock, setUnknownLock] = useState<{ hash: string; action: string } | null>(null);
  const [importIncompleteAck, setImportIncompleteAck] = useState(false);
  const [importOwnershipAck, setImportOwnershipAck] = useState(false);
  const lastAccount = useRef<string | null>(null);

  const refreshGeneration = useRef(0);
  const refresh = useCallback(async (preserveNotice = false) => {
    const generation = ++refreshGeneration.current;
    if (lastAccount.current !== account) {
      // Account switch: never show the previous wallet's collections/proceeds.
      lastAccount.current = account;
      setCollections([]);
      setCredits({ current: null, legacy: null, legacyAddress: null, usdc: null, usdcAddress: null });
      setEditing(null);
      setConfirmDelist(null);
      setNotice("");
      setTxHash("");
    }
    if (!account) {
      setCollections([]);
      setCredits({ current: null, legacy: null, legacyAddress: null, usdc: null, usdcAddress: null });
      setLoadError("");
      setLoading(false);
      return;
    }
    setLoading(true);
    setLoadError("");
    try {
      const config = await loadChainConfig();
      if (config.chainId !== BASE_MAINNET || !config.registry || !config.marketplace) {
        throw new Error("PLUCO's Base registry or marketplace is not configured.");
      }
      const read = getBaseProvider();
      const registry = new Contract(config.registry, REGISTRY_ABI, read);
      const registrantAddresses = (await registry.collectionsByArtist(account)) as string[];
      // Union with collections this wallet OWNS but did not register
      // (ownership transferred, or registered by another wallet): scan the
      // registry and read owner() on each, bounded concurrency.
      const ownedAddresses: string[] = [];
      try {
        const all = await readAllRegistry();
        const candidates = all.data.map((c) => c.address)
          .filter((a) => !registrantAddresses.some((r) => r.toLowerCase() === a.toLowerCase()));
        for (let i = 0; i < candidates.length; i += 12) {
          const batch = candidates.slice(i, i + 12);
          const owners = await Promise.all(batch.map((a) =>
            new Contract(a, COLLECTION_READ, read).owner().then(String).catch(() => "")));
          batch.forEach((a, idx) => {
            if (owners[idx] && owners[idx].toLowerCase() === account.toLowerCase()) ownedAddresses.push(a);
          });
        }
      } catch { /* registrant rows still load; owned scan is additive */ }
      const addresses = [...registrantAddresses, ...ownedAddresses];
      const rows = await Promise.all(
        addresses.map(async (address) => {
          const collection = new Contract(address, COLLECTION_READ, read);
          const probe = new Contract(address, COLLECTION_PROBE, read);
          const [registered, owner, name, symbol, minted, supply, priceProbe, saleProbe, royalty, contractBalance, totalSupplyProbe, maxSupplyConstProbe, proceedsProbe, creditsRaw, feeProbe, totalMintedProbe] = await Promise.all([
            registry.get(address).catch(() => null),
            collection.owner().catch(() => ""),
            collection.name().catch(() => "Unknown collection"),
            collection.symbol().catch(() => ""),
            collection.totalMinted().catch(() => collection.totalSupply().catch(() => null)),
            collection.maxSupply().catch(() => collection.MAX_SUPPLY().catch(() => null)),
            probeCall(() => collection.mintPrice()),
            probeCall(() => collection.saleOpen()),
            collection.royaltyInfo(0, BigInt(10_000)).catch(() => null),
            read.getBalance(address).then((value) => value as bigint).catch(() => null),
            probeCall(() => collection.totalSupply()),
            probeCall(() => collection.MAX_SUPPLY()),
            probeCall(() => probe.proceedsBalance().then((v: bigint) => BigInt(v))),
            account ? probe.credits(account).then((v: bigint) => BigInt(v)).catch(() => null) : Promise.resolve(null),
            probeCall(() => probe.feeBps()),
            probeCall(() => collection.totalMinted()),
          ]);
          // RPC failure is unknown (null), never absent (false): only a
          // definitive revert proves a function is missing. Collapsing
          // the two would classify a Base outage as a different kind of
          // collection and disable controls that actually exist.
          const present = (result: { status: string }) =>
            result.status === "ok" ? true : result.status === "absent" ? false : null;
          const price = priceProbe.status === "ok" ? priceProbe.value : null;
          const sale = saleProbe.status === "ok" ? saleProbe.value : null;
          const proceedsRaw = proceedsProbe.status === "ok" ? proceedsProbe.value : null;
          const caps = classifyCollection({
            saleOpen: present(saleProbe),
            mintPrice: present(priceProbe),
            totalMinted: present(totalMintedProbe),
            totalSupply: present(totalSupplyProbe),
            maxSupplyConst: present(maxSupplyConstProbe),
            proceedsBalance: present(proceedsProbe),
            feeBps: present(feeProbe),
          });
          const isRegistrant = registrantAddresses.some((r) => r.toLowerCase() === address.toLowerCase());
          const isContractOwner = Boolean(owner) && String(owner).toLowerCase() === account.toLowerCase();
          const metadataURI = registered ? String(registered[4] ?? "") : "";
          const meta = metadataURI ? await readCollectionMetadata(metadataURI) : null;
          return {
            address,
            name: meta?.name || String(name),
            symbol: String(symbol),
            category: registered ? String(registered[3] ?? "") : "",
            metadataURI,
            active: registered ? Boolean(registered[6]) : null,
            owner: String(owner),
            minted: minted === null ? null : Number(minted),
            supply: supply === null ? null : Number(supply),
            price: price === null ? null : formatEther(price as bigint),
            saleOpen: sale === null ? null : Boolean(sale),
            royaltyPercent: royalty ? Number((royalty as [string, bigint])[1]) / 100 : null,
            royaltyReceiver: royalty && String((royalty as [string, bigint])[0]).toLowerCase() !== "0x0000000000000000000000000000000000000000"
              ? String((royalty as [string, bigint])[0])
              : null,
            contractBalance: contractBalance === null ? null : BigInt(contractBalance as bigint),
            meta,
            role: isRegistrant && isContractOwner ? "both" : isContractOwner ? "owner" : "registrant",
            caps,
            proceedsBalance: proceedsRaw,
            collectionCredits: creditsRaw,
          } satisfies StudioCollection;
        })
      );
      const market = new Contract(config.marketplace, MARKET_READ, read);
      const legacyAddress = config.legacyMarketplace && config.legacyMarketplace.toLowerCase() !== config.marketplace.toLowerCase()
        ? config.legacyMarketplace
        : null;
      const [currentCredit, legacyCredit, usdcCredit] = await Promise.all([
        market.credits(account).then((value: bigint) => BigInt(value)).catch(() => null),
        legacyAddress
          ? new Contract(legacyAddress, MARKET_READ, read).credits(account).then((value: bigint) => BigInt(value)).catch(() => null)
          : Promise.resolve(null),
        // USDC pull credits exist only once the unified marketplace is configured.
        config.unifiedMarketplace
          ? new Contract(config.unifiedMarketplace, MARKET_READ, read).tokenCredits(BASE_USDC_ADDRESS, account).then((value: bigint) => BigInt(value)).catch(() => null)
          : Promise.resolve(null),
      ]);
      if (generation !== refreshGeneration.current) return;
      setCollections(rows);
      setCredits({ current: currentCredit, legacy: legacyCredit, legacyAddress, usdc: usdcCredit, usdcAddress: config.unifiedMarketplace ?? null });
    } catch (error) {
      if (generation !== refreshGeneration.current) return;
      // Distinct error state: a failed read is not "no collections".
      setLoadError(errorMessage(error, "Could not load your creator studio from Base."));
      if (!preserveNotice) setNotice("");
    } finally {
      if (generation === refreshGeneration.current) setLoading(false);
    }
  }, [account]);

  useEffect(() => {
    queueMicrotask(() => void refresh());
  }, [refresh]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("pluco:profile-contracturi-retry:v1");
      if (raw) {
        const parsed = JSON.parse(raw) as { address?: string; uri?: string };
        if (parsed.address && isAddress(parsed.address) && parsed.uri) {
          const retry = { address: parsed.address, uri: parsed.uri };
          queueMicrotask(() => setProfileRetry(retry));
        }
      }
    } catch { /* no retry pending */ }
    const locks = loadUnknownLocks("studio");
    if (locks.length) {
      const lock = locks[locks.length - 1];
      queueMicrotask(() => setUnknownLock({ hash: lock.hash, action: lock.action }));
      void getBaseProvider().getTransactionReceipt(lock.hash).then((receipt) => {
        if (!receipt) return;
        clearUnknownLock("studio");
        setUnknownLock(null);
        setNotice(receipt.status === 1
          ? "Your earlier Studio transaction (" + lock.action + ") confirmed on Base, so actions are unlocked. Refresh to see current state before repeating it."
          : "Your earlier Studio transaction (" + lock.action + ") reverted, so actions are unlocked.");
        void refresh(true);
      }).catch(() => { /* keep locked */ });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totals = useMemo(() => {
    // Unknowns stay unknown: a total is null when any input is unread,
    // never a partial sum presented as the whole.
    let items: number | null = 0;
    let listed: number | null = catalog && !(catalog.listingsError && !catalog.items.length) ? 0 : null;
    let sales = 0;
    let volume = 0;
    for (const row of collections) {
      items = items === null || row.minted === null ? null : items + row.minted;
      const summary = catalog?.collections.find((entry) => entry.key === row.address.toLowerCase());
      if (listed !== null) listed = summary ? listed + summary.listedCount : null;
      const stats = statsFor(activityStats, row.address);
      sales += stats?.sales ?? 0;
      volume += stats?.volumeEth ?? 0;
    }
    return { items, listed, sales, volume };
  }, [collections, catalog, activityStats]);

  async function signerContract(address: string, abi: string[]) {
    if (!provider || !account) throw new Error("Connect the wallet that owns this collection.");
    if (!isAddress(address)) {
      throw new Error("A wallet or collection address was missing or invalid, so nothing was sent. Reconnect the owner wallet, refresh Studio, and try again.");
    }
    await switchChain(BASE_MAINNET);
    const wallet = new BrowserProvider(provider as never);
    const network = await wallet.getNetwork();
    if (Number(network.chainId) !== BASE_MAINNET) {
      throw new Error("Your wallet is not on Base mainnet (chain 8453). Nothing was sent.");
    }
    const signer = await wallet.getSigner();
    if ((await signer.getAddress()).toLowerCase() !== account.toLowerCase()) {
      throw new Error("The wallet account changed. Reconnect the wallet that owns this collection.");
    }
    return new Contract(address, abi, signer);
  }

  async function runTx(label: string, action: () => Promise<{ hash: string; wait: () => Promise<{ status: number } | null> }>, done: string | (() => string)) {
    if (busyRef.current) return;
    if (unknownLock) {
      setNotice("A previous Studio transaction (" + unknownLock.action + ", " + unknownLock.hash + ") was submitted with unknown outcome. Check it on BaseScan and unlock below before sending another.");
      return;
    }
    busyRef.current = true;
    setBusy(label);
    setNotice("");
    setTxHash("");
    let submittedHash = "";
    try {
      const tx = await action();
      submittedHash = tx.hash;
      setTxHash(tx.hash);
      trackWalletActivity(account, "market", label + " on Base", tx.hash);
      setNotice("Transaction submitted. Waiting for Base confirmation…");
      const receipt = await waitForReceipt(tx);
      if (!receipt) {
        persistStudioLock(tx.hash, label);
        setUnknownLock({ hash: tx.hash, action: label });
        setNotice("Transaction submitted (" + tx.hash + ") but no receipt arrived, so its state is unknown. It is saved on this device and Studio actions stay locked until it resolves or you confirm you checked BaseScan — retrying could duplicate it.");
        return;
      }
      clearUnknownLock("studio");
      if (receipt.status !== 1) throw new Error("Transaction reverted onchain.");
      setNotice(typeof done === "function" ? done() : done);
      await refresh(true);
    } catch (error) {
      // A failure after submission (receipt polling/timeout) is
      // submitted-but-unknown, never a plain failure to retry blindly.
      if (submittedHash && classifyTxError(error).kind === "receipt-timeout") {
        persistStudioLock(submittedHash, label);
        setUnknownLock({ hash: submittedHash, action: label });
      }
      setNotice(submittedHash && classifyTxError(error).kind !== "rejected"
        ? "Transaction submitted (" + submittedHash + ") but confirmation could not be verified: " + errorMessage(error, "unknown error") + " Check it on BaseScan before retrying."
        : errorMessage(error, "Transaction failed."));
    } finally {
      busyRef.current = false;
      setBusy("");
    }
  }

  function openEditor(row: StudioCollection) {
    if (editing === row.address) {
      setEditing(null);
      return;
    }
    setEditing(row.address);
    setProfileForm({
      description: row.meta?.description ?? "",
      website: row.meta?.website ?? "",
      twitter: row.meta?.twitter ? row.meta.twitter.replace(/^https:\/\/(www\.)?(x|twitter)\.com\//i, "") : "",
      discord: row.meta?.discord ?? "",
      instagram: row.meta?.instagram ? row.meta.instagram.replace(/^https:\/\/(www\.)?instagram\.com\//i, "").replace(/\/$/, "") : "",
      telegram: row.meta?.telegram ? row.meta.telegram.replace(/^https:\/\/t\.me\//i, "") : "",
      logoFile: null,
      bannerFile: null,
      coverImage: row.meta?.coverImage ?? null,
      bannerImage: row.meta?.bannerImage ?? null,
    });
    setRoyaltyInput(row.royaltyPercent === null ? "" : String(row.royaltyPercent));
    // Default to the receiver currently onchain, not silently to this wallet.
    setRoyaltyReceiver(row.royaltyReceiver ?? account ?? "");
    setRoyaltyReceiverConfirmedFor("");
    setConfirmDelist(null);
  }

  function royaltyConfirmKey(row: StudioCollection): string {
    return row.address.toLowerCase() + ":" +
      (row.royaltyReceiver?.toLowerCase() ?? "unknown") + ":" +
      royaltyReceiver.trim().toLowerCase();
  }

  function persistProfileRetry(address: string, uri: string) {
    setProfileRetry({ address, uri });
    try { window.localStorage.setItem("pluco:profile-contracturi-retry:v1", JSON.stringify({ address, uri })); } catch { /* session only */ }
  }
  function clearProfileRetry() {
    setProfileRetry(null);
    try { window.localStorage.removeItem("pluco:profile-contracturi-retry:v1"); } catch { /* ignore */ }
  }
  /** Persist + surface an unknown-outcome lock for a submitted tx. */
  function lockUnknownOutcome(hash: string, action: string) {
    persistStudioLock(hash, action);
    setUnknownLock({ hash, action });
  }
  function unknownLockNotice(): string | null {
    return unknownLock
      ? "A previous Studio transaction (" + unknownLock.action + ", " + unknownLock.hash + ") was submitted with unknown outcome. Check it on BaseScan and unlock above before sending another."
      : null;
  }

  /** Retry ONLY the failed contractURI step with the persisted published URI. */
  async function retryContractUri(row: StudioCollection) {
    if (!profileRetry || profileRetry.address.toLowerCase() !== row.address.toLowerCase()) return;
    if (busyRef.current || unknownLock) return;
    busyRef.current = true;
    setBusy("contracturi-" + row.address);
    let submittedHash = "";
    try {
      const collection = await signerContract(row.address, COLLECTION_WRITE);
      const currentProbe = await probeCall(() => collection.contractURI.staticCall());
      if (currentProbe.status === "rpc-error") {
        setNotice("contractURI could not be read from Base (RPC failure), so whether it is already set is unknown — nothing was sent. Retry in a moment; the retry record is kept.");
        return;
      }
      if (currentProbe.status === "absent") {
        setNotice("This collection contract has no contractURI() to set (the call reverted), so artwork shows on PLUCO via the registry only. Nothing was sent.");
        return;
      }
      const currentUri = String(currentProbe.value);
      if (currentUri === profileRetry.uri) {
        clearProfileRetry();
        setNotice("contractURI already points at the published profile — nothing was sent.");
        return;
      }
      await collection.setContractURI.staticCall(profileRetry.uri);
      const tx = await collection.setContractURI(profileRetry.uri);
      submittedHash = tx.hash;
      setTxHash(tx.hash);
      trackWalletActivity(account, "launch", "Set collection artwork (contractURI) on Base", tx.hash);
      const receipt = await waitForReceipt(tx);
      if (!receipt) {
        storeUnknownLock({ hash: tx.hash, action: "contractURI", scope: "studio" });
        setUnknownLock({ hash: tx.hash, action: "contractURI" });
        setNotice("contractURI transaction submitted but unconfirmed; Studio is locked until it resolves. The retry record is kept.");
        return;
      }
      if (receipt.status !== 1) throw new Error("contractURI update reverted.");
      clearProfileRetry();
      setNotice("Collection artwork is now set onchain (contractURI) — registry and uploads were not repeated.");
      await refresh(true);
    } catch (error) {
      if (submittedHash && classifyTxError(error).kind === "receipt-timeout") {
        lockUnknownOutcome(submittedHash, "contractURI");
      }
      setNotice("contractURI retry did not complete: " + errorMessage(error, "transaction failed") + " The published URI is still saved for another retry.");
    } finally {
      busyRef.current = false;
      setBusy("");
    }
  }

  async function saveProfile(row: StudioCollection) {
    const locked = unknownLockNotice();
    if (locked) { setNotice(locked); return; }
    if (!profileForm.logoFile && !profileForm.coverImage) {
      setNotice("Add the collection artwork (1:1) — the square icon shown on Base, OpenSea and wallets, separate from each token's artwork.");
      return;
    }
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy("profile-" + row.address);
    setNotice("");
    setTxHash("");
    let submittedHash = "";
    let submittedAction = "profile registry update";
    try {
      setNotice("Publishing collection profile…");
      const uri = await publishCollectionProfile(row.name, profileForm, collectionPageUrl(row.address), { account, provider });
      const config = await loadChainConfig();
      const issue = profileSaveIssue({ collectionAddress: row.address, registryAddress: config.registry, uri });
      if (issue) throw new Error(issue);
      const registry = await signerContract(config.registry, REGISTRY_ABI);
      await registry.setMetadataURI.staticCall(row.address, uri);
      const tx = await registry.setMetadataURI(row.address, uri);
      submittedHash = tx.hash;
      setTxHash(tx.hash);
      trackWalletActivity(account, "launch", "Update collection profile on Base", tx.hash);
      setNotice("Profile published. Confirming the registry update on Base…");
      const receipt = await waitForReceipt(tx);
      if (!receipt) {
        lockUnknownOutcome(tx.hash, submittedAction);
        setNotice("Registry update submitted (" + tx.hash + ") but unconfirmed, so its outcome is unknown. Studio actions stay locked until it resolves or you confirm you checked BaseScan — retrying could duplicate it.");
        return;
      }
      if (receipt.status !== 1) { submittedHash = ""; throw new Error("Registry update reverted onchain."); }
      submittedHash = "";
      // Same JSON on the collection contract itself (contractURI), so the
      // artwork shows on BaseScan, OpenSea and wallets — not only PLUCO.
      // Collections launched before contract metadata have no contractURI();
      // that is reported honestly, never as success.
      const collection = await signerContract(row.address, COLLECTION_WRITE);
      const currentProbe = await probeCall(() => collection.contractURI.staticCall());
      if (currentProbe.status === "rpc-error") {
        // Unknown, not absent: never claim "no contractURI" on an RPC
        // failure. Keep the retry record so only this step is retried.
        persistProfileRetry(row.address, uri);
        setNotice("Collection profile updated on PLUCO, but contractURI could not be read from Base (RPC failure), so whether the artwork is set onchain is unknown. Use “Retry contractURI only” below — it reuses the published profile URI.");
      } else if (currentProbe.status === "absent") {
        setNotice("Collection profile updated on PLUCO. This collection was launched before contract metadata, so it has no contractURI — its artwork shows on PLUCO via the registry, but BaseScan/OpenSea/wallets cannot read it from the contract.");
      } else if (String(currentProbe.value) === uri) {
        clearProfileRetry();
        setNotice("Collection profile updated. The square artwork, banner and links now show on PLUCO and onchain (contractURI).");
      } else {
        setNotice("Registry updated. Confirm setting the artwork onchain (contractURI) in your wallet…");
        let uriSubmittedHash = "";
        try {
          await collection.setContractURI.staticCall(uri);
          const uriTx = await collection.setContractURI(uri);
          uriSubmittedHash = uriTx.hash;
          submittedHash = uriTx.hash;
          submittedAction = "contractURI";
          setTxHash(uriTx.hash);
          trackWalletActivity(account, "launch", "Set collection artwork (contractURI) on Base", uriTx.hash);
          const uriReceipt = await waitForReceipt(uriTx);
          if (!uriReceipt) {
            lockUnknownOutcome(uriTx.hash, "contractURI");
            persistProfileRetry(row.address, uri);
            setNotice("Collection profile updated on PLUCO, but the contractURI transaction (" + uriTx.hash + ") is unconfirmed, so its outcome is unknown. Studio stays locked until it resolves or you confirm you checked BaseScan; the retry record is kept.");
            await refresh(true);
            return;
          }
          if (uriReceipt.status !== 1) { submittedHash = ""; throw new Error("contractURI update reverted onchain."); }
          submittedHash = "";
          clearProfileRetry();
          setNotice("Collection profile updated. The square artwork, banner and links now show on PLUCO and onchain (contractURI) for BaseScan, OpenSea and wallets.");
        } catch (error) {
          if (uriSubmittedHash && classifyTxError(error).kind === "receipt-timeout") {
            lockUnknownOutcome(uriSubmittedHash, "contractURI");
          }
          persistProfileRetry(row.address, uri);
          setNotice("Collection profile updated on PLUCO, but setting contractURI did not complete (" + errorMessage(error, "transaction failed") + "). Use “Retry contractURI only” below — it reuses the published profile URI and does not re-upload or re-update the registry.");
        }
      }
      await refresh(true);
    } catch (error) {
      if (submittedHash && classifyTxError(error).kind === "receipt-timeout") {
        lockUnknownOutcome(submittedHash, submittedAction);
      }
      setNotice(errorMessage(error, "Could not update the collection profile."));
    } finally {
      busyRef.current = false;
      setBusy("");
    }
  }

  async function saveRoyalty(row: StudioCollection) {
    if (!/^\d+(\.\d{1,2})?$/.test(royaltyInput.trim())) {
      setNotice("Enter a royalty percentage between 0% and 20% (20% is the PLUCO UI cap; up to two decimals).");
      return;
    }
    const percent = Number(royaltyInput);
    if (!Number.isFinite(percent) || percent < 0 || percent > 20) {
      setNotice("Royalty must be between 0% and 20% — 20% is the PLUCO UI cap.");
      return;
    }
    if (!isAddress(royaltyReceiver.trim()) || royaltyReceiver.trim().toLowerCase() === "0x0000000000000000000000000000000000000000") {
      setNotice("Royalty receiver must be a valid non-zero address — the zero address would burn every royalty.");
      return;
    }
    if (
      (!row.royaltyReceiver ||
        royaltyReceiver.trim().toLowerCase() !== row.royaltyReceiver.toLowerCase()) &&
      royaltyReceiverConfirmedFor !== royaltyConfirmKey(row)
    ) {
      setNotice(row.royaltyReceiver
        ? "Royalty receiver changed from the current onchain receiver (" + row.royaltyReceiver + "). Tick the confirmation below, then save again — future royalties would go to the new address."
        : "The current royalty receiver could not be read (or is unset), so setting it to " + royaltyReceiver.trim() + " needs the confirmation below. Tick it, then save again — nothing was sent.");
      return;
    }
    await runTx(
      "royalty-" + row.address,
      async () => {
        // Fresh owner + royalty read: the row may be stale (ownership or
        // receiver changed since load), and a confirmation ticked
        // against a stale receiver must not approve a different change.
        const read = new Contract(row.address, COLLECTION_READ, getBaseProvider());
        const [freshOwner, freshRoyalty] = await Promise.all([
          read.owner().then((v: string) => String(v)).catch(() => ""),
          read.royaltyInfo(0, BigInt(10_000)).catch(() => null),
        ]);
        if (!freshOwner || !account || freshOwner.toLowerCase() !== account.toLowerCase()) {
          void refresh(true);
          throw new Error("Collection owner is now " + (freshOwner || "unreadable") + ", not this wallet. Nothing was sent — reconnect the owner wallet.");
        }
        if (!freshRoyalty) {
          throw new Error("The current royalty receiver could not be re-read from Base (unknown), so this change cannot be confirmed against it. Nothing was sent — retry in a moment.");
        }
        const freshReceiver = String((freshRoyalty as [string, bigint])[0]);
        const freshIsZero = freshReceiver.toLowerCase() === "0x0000000000000000000000000000000000000000";
        if (!freshIsZero &&
            freshReceiver.toLowerCase() !== (row.royaltyReceiver ?? "").toLowerCase() &&
            royaltyReceiver.trim().toLowerCase() !== freshReceiver.toLowerCase()) {
          void refresh(true);
          throw new Error("Royalty receiver changed onchain to " + freshReceiver + " since this page loaded. Review the refreshed value and confirm again — nothing was sent.");
        }
        if (freshIsZero && row.royaltyReceiver) {
          void refresh(true);
          throw new Error("Royalty receiver was cleared onchain since this page loaded. Review the refreshed value and confirm again — nothing was sent.");
        }
        const collection = await signerContract(row.address, COLLECTION_WRITE);
        const bps = BigInt(Math.round(percent * 100));
        await collection.setDefaultRoyalty.staticCall(royaltyReceiver.trim(), bps);
        return collection.setDefaultRoyalty(royaltyReceiver.trim(), bps);
      },
      "Royalty updated to " + percent + "% for future resales."
    );
  }

  /** Register an already-deployed collection (e.g. launch registration was rejected). */
  async function importCollection() {
    const locked = unknownLockNotice();
    if (locked) { setNotice(locked); return; }
    const target = importAddress.trim();
    if (!isAddress(target)) {
      setNotice("Enter a valid collection contract address to register.");
      return;
    }
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy("import");
    setNotice("");
    setTxHash("");
    let submittedHash = "";
    let submittedAction = "register collection";
    try {
      const config = await loadChainConfig();
      if (!config.registry) throw new Error("The PLUCO registry is not configured.");
      const read = getBaseProvider();
      const registryRead = new Contract(config.registry, REGISTRY_ABI, read);
      const registeredProbe = await probeCall(() => registryRead.isRegistered(target));
      if (registeredProbe.status === "rpc-error") {
        throw new Error("Registry status for that collection could not be read from Base (RPC failure), so whether it is already registered is unknown — nothing was sent. Retry in a moment.");
      }
      if (registeredProbe.status === "ok" && registeredProbe.value) {
        const activeProbe = await probeCall(() => registryRead.isActive(target));
        setNotice(activeProbe.status === "rpc-error"
          ? "That collection is already registered, but whether it is active or delisted could not be read from Base (RPC failure) — that standing is unknown, not delisted. Nothing was sent; refresh in a moment."
          : activeProbe.status === "ok" && activeProbe.value
            ? "That collection is already registered and active — nothing was sent. Refresh to see it above."
            : "That collection is already registered but delisted (hidden from discovery, listings unbuyable). Relist it from its settings above if this wallet registered it; registering again would revert.");
        await refresh(true);
        return;
      }
      // Prechecks with honest errors before any transaction is offered:
      // the address must hold contract code and answer as an ERC-721, and
      // when it exposes owner() only that wallet can register it.
      let code: string;
      try {
        code = await read.getCode(target);
      } catch {
        throw new Error("Whether contract code exists at that address could not be read from Base (RPC failure) — that is unknown, not an empty address. Nothing was sent; retry in a moment.");
      }
      if (!code || code === "0x") {
        throw new Error("No contract code at that address on Base. Check the address — nothing was sent.");
      }
      const probe = new Contract(target, COLLECTION_READ, read);
      const erc721Probe = await probeCall(() => probe.supportsInterface("0x80ac58cd"));
      if (erc721Probe.status === "rpc-error") {
        throw new Error("ERC-721 support could not be read from Base (RPC failure), so it is unknown — not absent. Nothing was sent; retry in a moment.");
      }
      const isErc721 = erc721Probe.status === "ok" ? Boolean(erc721Probe.value) : null;
      if (isErc721 === false) {
        throw new Error("That contract does not report ERC-721 support, so the registry would reject it. Nothing was sent.");
      }
      const ownerProbe = await probeCall(() => probe.owner());
      if (ownerProbe.status === "rpc-error") {
        throw new Error("The contract owner could not be read from Base (RPC failure), so ownership is unknown — not unverifiable-by-absence. Nothing was sent; retry in a moment.");
      }
      const contractOwner = ownerProbe.status === "ok" ? String(ownerProbe.value) : "";
      if ((!contractOwner || isErc721 === null) && !importOwnershipAck) {
        throw new Error("Ownership of this contract could not be verified (owner() " + (contractOwner ? "read" : "unreadable") + ", ERC-721 support " + (isErc721 === null ? "unknown" : "confirmed") + "). Registering a collection you may not own can misattribute it — tick the unverifiable-ownership acknowledgement below only if you accept that, then register again. Nothing was sent.");
      }
      if (!importProfile.logoFile && !importProfile.coverImage && !importIncompleteAck) {
        throw new Error("Add the 1:1 collection artwork below, or tick “Register incomplete without artwork” to register now and add artwork later in Settings. Nothing was sent.");
      }
      if (contractOwner && account && contractOwner.toLowerCase() !== account.toLowerCase()) {
        throw new Error(
          "This collection is owned by " + contractOwner + ". Only its owner wallet can register it — reconnect with that wallet. Nothing was sent."
        );
      }
      let name = importName.trim();
      if (!name) {
        const nameProbe = await probeCall(() => probe.name());
        if (nameProbe.status === "rpc-error") {
          throw new Error("The collection name could not be read from Base (RPC failure), so it is unknown. Enter the collection name, or retry in a moment — nothing was sent.");
        }
        name = nameProbe.status === "ok" ? String(nameProbe.value) : "";
      }
      if (!name) throw new Error("Could not read a name from that contract. Enter the collection name, then register.");
      let metadataURI = "";
      if (profileFormHasContent(importProfile)) {
        setNotice("Publishing collection artwork and profile…");
        metadataURI = await publishCollectionProfile(name, importProfile, collectionPageUrl(target));
      }
      const registry = await signerContract(config.registry, REGISTRY_ABI);
      await registry.register.staticCall(target, name, allowedCollectionCategory(importCategory), metadataURI);
      const tx = await registry.register(target, name, allowedCollectionCategory(importCategory), metadataURI);
      submittedHash = tx.hash;
      setTxHash(tx.hash);
      trackWalletActivity(account, "launch", "Register collection on Base", tx.hash);
      setNotice("Registration submitted. Waiting for Base confirmation…");
      const receipt = await waitForReceipt(tx);
      if (!receipt) {
        lockUnknownOutcome(tx.hash, submittedAction);
        setNotice("Registration submitted (" + tx.hash + ") but unconfirmed, so its outcome is unknown. Studio actions stay locked until it resolves or you confirm you checked BaseScan — registering again could duplicate or revert.");
        return;
      }
      if (receipt.status !== 1) { submittedHash = ""; throw new Error("Registration reverted onchain."); }
      submittedHash = "";
      setImportAddress("");
      setImportName("");
      setImportProfile(EMPTY_PROFILE_FORM);
      let done = "Collection registered on Base and added to your studio." +
        (!metadataURI ? " It is INCOMPLETE: no collection artwork/profile yet — add it in Settings below." : "") +
        (!contractOwner ? " Ownership was unverifiable and registered under your acknowledgement." : "");
      if (metadataURI && contractOwner && account && contractOwner.toLowerCase() === account.toLowerCase()) {
        // Best-effort contractURI so the 1:1 artwork also shows on
        // BaseScan/OpenSea/wallets; older contracts without it keep the
        // registry metadata, and registration already succeeded either way.
        let uriSubmittedHash = "";
        try {
          const collection = await signerContract(target, COLLECTION_WRITE);
          await collection.setContractURI.staticCall(metadataURI);
          const uriTx = await collection.setContractURI(metadataURI);
          uriSubmittedHash = uriTx.hash;
          submittedHash = uriTx.hash;
          submittedAction = "contractURI";
          trackWalletActivity(account, "launch", "Set collection artwork (contractURI) on Base", uriTx.hash);
          const uriReceipt = await waitForReceipt(uriTx);
          if (!uriReceipt) {
            lockUnknownOutcome(uriTx.hash, "contractURI");
            done += " The contractURI transaction (" + uriTx.hash + ") is unconfirmed, so whether the artwork is set onchain is unknown; Studio stays locked until it resolves or you confirm you checked BaseScan.";
          } else if (uriReceipt.status !== 1) {
            submittedHash = "";
            done += " The contractURI transaction reverted, so artwork shows on PLUCO via the registry.";
          } else {
            submittedHash = "";
            done += " Collection artwork also set onchain via contractURI.";
          }
        } catch (error) {
          if (uriSubmittedHash && classifyTxError(error).kind === "receipt-timeout") {
            lockUnknownOutcome(uriSubmittedHash, "contractURI");
            done += " The contractURI transaction (" + uriSubmittedHash + ") was submitted but unconfirmed, so whether the artwork is set onchain is unknown; Studio stays locked until it resolves or you confirm you checked BaseScan.";
          } else if (!uriSubmittedHash && classifyProbeFailure(error) === "absent") {
            done += " This contract does not accept contractURI (the call reverted), so artwork shows on PLUCO via the registry.";
          } else {
            // RPC failure or wallet rejection: unknown/not sent, never
            // "does not accept contractURI". Keep a retry record.
            persistProfileRetry(target, metadataURI);
            done += " Setting contractURI did not complete (" + errorMessage(error, "transaction failed") + "), so whether the artwork is set onchain is unknown. Use “Retry contractURI only” in its settings — it reuses the published profile URI.";
          }
        }
      }
      setNotice(done);
      await refresh(true);
    } catch (error) {
      if (submittedHash && classifyTxError(error).kind === "receipt-timeout") {
        lockUnknownOutcome(submittedHash, submittedAction);
      }
      setNotice(errorMessage(error, "Could not register that collection. It must be an ERC-721 contract; if it exposes owner(), only its owner can register it."));
    } finally {
      busyRef.current = false;
      setBusy("");
    }
  }

  const marketplaceCreditTotal =
    credits.current !== null && (credits.legacyAddress === null || credits.legacy !== null)
      ? credits.current + (credits.legacy ?? BigInt(0))
      : null;

  if (!account) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-8 sm:p-10">
        <p className="eyebrow">Creator studio</p>
        <h1 className="mt-3 text-3xl">Your work, in one place.</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-mute">
          Connect the wallet you use to register collections to create collections and items,
          edit collection settings, and withdraw marketplace proceeds.
        </p>
        <div className="mt-6 max-w-[420px]">
          <WalletButtons />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/launch" className="btn-secondary"><Plus size={14} aria-hidden="true" /> Create a collection</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="eyebrow">Creator studio</p>
          <h1 className="mt-3 text-3xl sm:text-4xl">Your studio</h1>
          <p className="mt-2 font-mono text-xs text-mute">
            {shortAddress(account)} · {onBase ? "Base mainnet" : "Switch to Base to transact"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/launch" className="btn"><Plus size={14} aria-hidden="true" /> New collection</Link>
          <Link href="/mint" className="btn-secondary"><Plus size={14} aria-hidden="true" /> Create item</Link>
          <button type="button" onClick={() => void refresh()} disabled={loading} className="btn-secondary disabled:opacity-50">
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} aria-hidden="true" /> Refresh
          </button>
        </div>
      </header>

      {notice ? (
        <div role="status" className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[95] max-h-[40dvh] overflow-y-auto break-all rounded-2xl border border-line-strong bg-ink/95 p-4 pr-14 text-sm shadow-2xl backdrop-blur-xl sm:left-auto sm:right-6 sm:max-w-[440px]">
          <button type="button" onClick={() => setNotice("")} aria-label="Dismiss notice" className="touch-target focus-ring absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full text-mute transition hover:text-paper"><X size={15} aria-hidden="true" /></button>
          {notice}
          {txHash ? (
            <a className="link-underline ml-2 inline-flex items-center gap-1" href={"https://basescan.org/tx/" + txHash} target="_blank" rel="noreferrer">
              View transaction <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          ) : null}
        </div>
      ) : null}
      {unknownLock ? (
        <p role="alert" className="border border-line bg-ink/40 p-4 text-[12px] leading-5 text-gold">
          Studio transaction submitted, outcome unknown ({unknownLock.action}). Actions stay locked until its receipt resolves on load or you confirm you checked BaseScan.
          <a href={"https://basescan.org/tx/" + unknownLock.hash} target="_blank" rel="noreferrer" className="ml-1 underline">View transaction</a>
          <button type="button" onClick={() => { clearUnknownLock("studio"); setUnknownLock(null); }}
            className="ml-2 inline-flex min-h-11 items-center rounded-full border border-line px-3.5 text-[11px] text-paper">
            I checked BaseScan — unlock
          </button>
        </p>
      ) : null}
      {loadError && collections.length > 0 ? (
        <p role="alert" className="text-[12px] leading-5 text-gold">
          Refresh failed ({loadError}); the collections below may be stale.
        </p>
      ) : null}
      {catalogError ? (
        <p role="status" className="text-[12px] leading-5 text-faint">
          Marketplace listing totals could not be read, so “Listed now” may be incomplete. Collection settings below still read directly from Base.
        </p>
      ) : null}

      {(() => {
        const selected = collections.find((row) => row.address === selectedAddress) ?? collections[0];
        const selectedSummary = selected ? catalog?.collections.find((e) => e.key === selected.address.toLowerCase()) : null;
        // Personal milestone vs per-collection milestones are different
        // scopes: finishing one collection must not read as finishing
        // every collection, and an unreadable step is unknown, not
        // not-done.
        const steps: (ChecklistStep & { href: string; cta: string })[] = [
          {
            scope: "personal",
            label: "Launch or register a collection (you)",
            done: collections.length > 0,
            href: "/launch",
            cta: "Launch",
          },
          {
            scope: "collection",
            label: selected ? "Mint a piece in " + selected.name : "Mint your first piece",
            done: selected ? (selected.minted === null ? null : selected.minted > 0) : false,
            href: selected ? "/mint?collection=" + selected.address : "/mint",
            cta: "Create item",
          },
          {
            scope: "collection",
            label: selected ? "Add 1:1 artwork to " + selected.name : "Add 1:1 collection artwork",
            done: selected ? Boolean(selected.meta?.coverImage) : false,
            href: selected ? "#collection-" + selected.address : "/launch",
            cta: "Open Settings below",
          },
          {
            scope: "collection",
            label: selected ? "List a piece from " + selected.name : "List a piece for sale",
            done: !selected ? false : selectedSummary ? selectedSummary.listedCount > 0 : catalog?.listingsError ? null : false,
            href: "/sell",
            cta: "Sell",
          },
        ];
        const summary = checklistSummary(steps);
        if (loading && collections.length === 0) return <section className="rounded-2xl border border-line bg-surface p-5 sm:p-7" role="status"><p className="text-[13px] text-faint">Reading your creator checklist from Base…</p></section>;
        if (summary.allDone && collections.length <= 1) return null;
        return (
          <section className="rounded-2xl border border-line bg-surface p-5 sm:p-7" aria-label="Creator checklist">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="eyebrow">Getting to your first sale</p>
                <h2 className="mt-2 text-xl">Creator checklist</h2>
              </div>
              <p className="num text-[12px] text-faint">
                You: {summary.personalDone} of {summary.personalTotal} done
                {selected ? <> · {selected.name}: {summary.collectionDone} of {summary.collectionTotal} done</> : null}
                {" "}— read from Base, not guessed{collections.length > 1 ? "; other collections have their own milestones below" : ""}
              </p>
            </div>
            <ol className="mt-4 grid gap-2 sm:grid-cols-2">
              {steps.map((step) => (
                <li key={step.label} className="flex items-center justify-between gap-3 border border-line bg-ink/40 px-3.5 py-3">
                  <span className="flex items-center gap-2.5 text-[13px] text-body">
                    {step.done ? (
                      <Check size={15} aria-hidden="true" className="shrink-0 text-emerald-300" />
                    ) : (
                      <Circle size={15} aria-hidden="true" className="shrink-0 text-faint" />
                    )}
                    <span className={step.done ? "text-mute line-through" : ""}>{step.label}{step.done === null ? <span className="text-faint"> — couldn&apos;t be read</span> : null}</span>
                  </span>
                  {step.done === false ? (
                    <Link href={step.href} className="inline-flex min-h-11 shrink-0 items-center text-[12px] font-semibold text-paper hover:underline">
                      {step.cta}
                    </Link>
                  ) : null}
                </li>
              ))}
            </ol>
            {collections.length > 1 ? (
              <label className="mt-4 block text-[12px] text-mute">
                Checklist for
                <select value={selected?.address ?? ""} onChange={(e) => setSelectedAddress(e.target.value)}
                  className="focus-ring ml-2 min-h-11 rounded-lg border border-line bg-ink px-3 py-2 text-[12px] text-paper">
                  {collections.map((row) => <option key={row.address} value={row.address}>{row.name} ({shortAddress(row.address)})</option>)}
                </select>
              </label>
            ) : null}
            {selected ? (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  className="btn-secondary h-11"
                  onClick={() => {
                    void navigator.clipboard?.writeText(collectionPageUrl(selected.address)).then(() => {
                      setCopiedShare(true);
                      window.setTimeout(() => setCopiedShare(false), 2000);
                    }).catch(() => setNotice("Copy failed — your collection page is " + collectionPageUrl(selected.address)));
                  }}
                >
                  <Copy size={14} aria-hidden="true" /> {copiedShare ? "Link copied" : "Copy " + selected.name + " link to share"}
                </button>
                <p className="text-[12px] text-faint">Share it anywhere — the page carries your artwork and listings.</p>
              </div>
            ) : null}
          </section>
        );
      })()}

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-5" aria-label="Studio totals">
        {[
          { label: "Collections", value: loading && collections.length === 0 ? "…" : compact(collections.length) },
          { label: "Items minted", value: totals.items === null ? "—" : compact(totals.items), hint: totals.items === null ? "some supplies unread" : undefined },
          { label: "Listed now", value: totals.listed === null ? "—" : compact(totals.listed), hint: totals.listed === null ? "catalog scan unavailable" : "in catalog scan" },
          {
            label: "Recent sales",
            value: activityStats.available ? compact(totals.sales) : "—",
            hint: activityStats.available ? formatEth(totals.volume) + " ETH volume" : "activity unavailable",
          },
          {
            label: "Marketplace proceeds to withdraw",
            value: loading && collections.length === 0 ? "…" : marketplaceCreditTotal === null ? "—" : formatEth(Number(formatEther(marketplaceCreditTotal))) + " ETH",
            hint: loading && collections.length === 0 ? "reading from Base…" : marketplaceCreditTotal === null ? "balance unknown — read failed" : credits.legacyAddress ? "current + legacy marketplace" : "current marketplace",
          },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
            <p className="text-[11px] text-faint">{stat.label}</p>
            <p className="num mt-1.5 text-[19px] font-semibold tracking-tight">{stat.value}</p>
            {stat.hint ? <p className="num mt-0.5 text-[11px] text-faint">{stat.hint}</p> : null}
          </div>
        ))}
      </section>

      <p className="text-[11px] leading-5 text-faint">{ACTIVITY_STATS_NOTE} {CATALOG_SCAN_NOTE}</p>
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-7">
        <p className="eyebrow">Earnings</p>
        <h2 className="mt-2 text-xl">Marketplace proceeds</h2>
        <p className="mt-1 text-xs leading-5 text-mute">
          Sale and offer proceeds are credited by each marketplace contract and withdrawn separately to this wallet.
          Primary mint proceeds sit in each collection contract instead — see “Primary mint proceeds (collection contract)” on every collection below.
          A “—” means the balance could not be read; it is unknown, not zero.
        </p>
        <p className="mt-1 text-xs leading-5 text-mute">{PROCEEDS_CREDIT_NOTE}</p>
        <div className="mt-4 divide-y divide-line border-y border-line">
          {[
            { key: "current", label: "Current marketplace credits (ETH)", balance: credits.current, address: null as string | null, paymentToken: null as string | null },
            ...(credits.legacyAddress
              ? [{ key: "legacy", label: "Legacy marketplace credits (ETH)", balance: credits.legacy, address: credits.legacyAddress, paymentToken: null as string | null }]
              : []),
            ...(credits.usdcAddress
              ? [{ key: "usdc", label: "Unified marketplace credits (USDC)", balance: credits.usdc, address: credits.usdcAddress, paymentToken: BASE_USDC_ADDRESS as string | null }]
              : []),
          ].map((row) => (
            <div key={row.key} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <p className="text-[12px] text-mute">{row.label}</p>
                <p className="num mt-0.5 text-[16px] font-semibold text-paper">
                  {row.balance === null ? "— unknown" : row.paymentToken ? formatPaymentAmount(row.balance, row.paymentToken) : <span title={formatEther(row.balance) + " ETH"}>{formatEth(Number(formatEther(row.balance)))} ETH</span>}
                </p>
              </div>
              <button
                type="button"
                disabled={busy !== "" || row.balance === null || row.balance <= BigInt(0)}
                onClick={() =>
                  void runTx(
                    "withdraw-" + row.key,
                    async () => {
                      const config = await loadChainConfig();
                      const target = row.address ?? config.marketplace;
                      const market = await signerContract(target, MARKET_READ);
                      // Fresh balance at send time, not the loaded row.
                      const amount = BigInt(row.paymentToken
                        ? await market.tokenCredits(row.paymentToken, account)
                        : await market.credits(account));
                      if (amount <= BigInt(0)) throw new Error("There are no " + row.label.toLowerCase() + " to withdraw.");
                      withdrawAmount.current = amount;
                      const withdrawFn = row.paymentToken
                        ? market.getFunction("withdraw(address)")
                        : market.getFunction("withdraw()");
                      if (row.paymentToken) await withdrawFn.staticCall(row.paymentToken);
                      else await withdrawFn.staticCall();
                      return row.paymentToken ? withdrawFn(row.paymentToken) : withdrawFn();
                    },
                    () => row.label + " withdrawn to your connected wallet: exactly " + (row.paymentToken && withdrawAmount.current !== null ? formatPaymentAmount(withdrawAmount.current, row.paymentToken) : formatEthExact(withdrawAmount.current) + " ETH") + "."
                  )
                }
                className="btn disabled:opacity-40"
              >
                {busy === "withdraw-" + row.key ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : <ArrowDownToLine size={14} aria-hidden="true" />}
                {busy === "withdraw-" + row.key ? "Withdrawing…" : "Withdraw"}
              </button>
            </div>
          ))}
          <div className="flex items-center justify-between gap-3 py-3">
            <p className="text-[12px] font-medium text-paper">Total marketplace credits (ETH)</p>
            <p className="num text-[16px] font-semibold text-paper">
              {marketplaceCreditTotal === null ? "— unknown" : <span title={formatEther(marketplaceCreditTotal) + " ETH"}>{formatEth(Number(formatEther(marketplaceCreditTotal)))} ETH</span>}
            </p>
          </div>
        </div>
      </section>

      <section id="import" className="scroll-mt-24 rounded-2xl border border-line bg-surface p-5 sm:p-7">
        <p className="eyebrow">Bring your collection</p>
        <h2 className="mt-2 text-xl">Register an existing collection</h2>
        <p className="mt-1 text-xs leading-5 text-mute">
          Already deployed an ERC-721 on Base — or a PLUCO launch whose registration was interrupted?
          Register it here without redeploying: holders, supply and history stay on your contract, and
          PLUCO adds discovery plus the marketplace. The registry is checked first, so an
          already-registered collection is never registered twice. If the contract exposes owner(),
          only its owner wallet can register it. Add 1:1 artwork below and it is published as the
          collection profile (and set via contractURI when the contract supports it).
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_160px_auto]">
          <label className="block">
            <span className="text-xs text-body">Collection contract address</span>
            <input value={importAddress} disabled={busy !== ""} onChange={(event) => setImportAddress(event.target.value)}
              placeholder="0x…" spellCheck={false}
              className="focus-ring mt-2 h-11 w-full rounded-lg border border-line bg-ink px-3 py-2 font-mono text-xs text-paper disabled:opacity-50" />
          </label>
          <label className="block">
            <span className="text-xs text-body">Name <span className="text-faint">(blank = read from contract)</span></span>
            <input value={importName} disabled={busy !== ""} onChange={(event) => setImportName(event.target.value)}
              placeholder="Collection name"
              className="focus-ring mt-2 h-11 w-full rounded-lg border border-line bg-ink px-3 py-2 text-sm text-paper disabled:opacity-50" />
          </label>
          <label className="block">
            <span className="text-xs text-body">Category</span>
            <select value={importCategory} disabled={busy !== ""} onChange={(event) => setImportCategory(event.target.value)}
              className="focus-ring mt-2 h-11 w-full rounded-lg border border-line bg-ink px-3 py-2 text-sm text-paper disabled:opacity-50">
              {COLLECTION_CATEGORIES.map((row) => <option key={row} value={row}>{row}</option>)}
            </select>
          </label>
          <div className="flex items-end">
            <button type="button" disabled={busy !== "" || !importAddress.trim()} onClick={() => void importCollection()} className="btn disabled:opacity-40">
              {busy === "import" ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : <Plus size={14} aria-hidden="true" />}
              {busy === "import" ? "Registering…" : "Register collection"}
            </button>
          </div>
        </div>
        <details className="mt-4">
          <summary className="flex min-h-11 cursor-pointer items-center text-[13px] font-medium text-paper">
            Collection artwork and profile (1:1 artwork required, or register incomplete below)
          </summary>
          <div className="mt-3">
            <CollectionProfileFields value={importProfile} onChange={setImportProfile} />
            <p className="mt-2 text-[11px] leading-5 text-faint">
              Publishing artwork needs a signed-in PLUCO account for uploads. Without artwork the
              collection is flagged incomplete until you add it in Settings.
            </p>
            <label className="mt-3 flex items-start gap-2 text-[12px] leading-5 text-gold">
              <input type="checkbox" checked={importIncompleteAck} onChange={(e) => setImportIncompleteAck(e.target.checked)} className="mt-1" />
              <span>Register incomplete without artwork — I will add the 1:1 collection artwork later in Settings.</span>
            </label>
            <label className="mt-2 flex items-start gap-2 text-[12px] leading-5 text-gold">
              <input type="checkbox" checked={importOwnershipAck} onChange={(e) => setImportOwnershipAck(e.target.checked)} className="mt-1" />
              <span>If ownership cannot be verified from owner()/ERC-721 reads, register anyway under my acknowledgement that it may not be mine to register.</span>
            </label>
          </div>
        </details>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <p className="eyebrow">Your collections</p>
            <h2 className="mt-2 text-xl">Collection management</h2>
          </div>
          <span className="text-xs text-faint">{collections.length} registrant/owned</span>
        </div>

        {loading && collections.length === 0 ? (
          <p className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-6 text-sm text-mute" role="status">
            <Loader2 size={14} className="animate-spin" aria-hidden="true" /> Reading your collections from Base…
          </p>
        ) : loadError && collections.length === 0 ? (
          <div role="alert" className="rounded-2xl border border-line bg-surface p-6">
            <p className="text-sm font-medium text-paper">Your collections could not be loaded.</p>
            <p className="mt-2 text-sm leading-6 text-mute">{loadError} This is a read failure — it does not mean you have no collections.</p>
            <button type="button" onClick={() => void refresh()} className="btn-secondary mt-4">
              <RefreshCw size={14} aria-hidden="true" /> Retry
            </button>
          </div>
        ) : collections.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line-strong p-8 text-center">
            <span className="mx-auto grid h-11 w-11 place-items-center rounded-full border border-line bg-surface">
              <Images size={18} aria-hidden="true" />
            </span>
            <h3 className="mt-3 text-lg">No registered or owned collections found.</h3>
            <p className="mx-auto mt-2 max-w-[460px] text-sm leading-6 text-mute">
              Collections registered or owned by this wallet appear here with stats and settings. Create
              your first collection to get started.
            </p>
            <Link href="/launch" className="btn mt-5 inline-flex"><Plus size={14} aria-hidden="true" /> Create a collection</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {collections.map((row) => {
              const summary = catalog?.collections.find((entry) => entry.key === row.address.toLowerCase());
              const stats = statsFor(activityStats, row.address);
              const cover =
                row.meta?.coverImage ??
                (catalog?.items ?? []).find((i) => i.collectionKey === row.address.toLowerCase() && i.image)?.image ??
                null;
              const isOwner = row.owner.toLowerCase() === account.toLowerCase();
              const isEditing = editing === row.address;
              return (
                <article key={row.address} id={"collection-" + row.address} className="scroll-mt-24 overflow-hidden rounded-2xl border border-line bg-surface">
                  {row.meta?.bannerImage ? (
                    <div className="h-24 overflow-hidden bg-surface-2 sm:h-32">
                      <GatewayImg src={row.meta.bannerImage} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
                    </div>
                  ) : null}
                  <div className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex min-w-0 items-start gap-4">
                        <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-surface-2 text-[16px] font-semibold uppercase text-paper">
                          {cover ? (
                            <GatewayImg src={cover} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
                          ) : (
                            row.name.slice(0, 1)
                          )}
                        </span>
                        <div className="min-w-0">
                          <h3 className="flex flex-wrap items-center gap-2 text-lg font-semibold">
                            <Link href={"/collections/" + row.address + "/"} className="hover:underline">{row.name}</Link>
                            <span className={cn("rounded-full border px-2 py-0.5 text-[10.5px] font-medium", row.active ? "border-emerald-500/30 text-emerald-300" : "border-line text-mute")}>
                              {row.active === null ? "Registry status unknown" : row.active ? "Listed in registry" : "Delisted"}
                            </span>
                            <span className="rounded-full border border-line px-2 py-0.5 text-[10.5px] font-medium text-mute">
                              {row.role === "both" ? "Registrant + owner" : row.role === "owner" ? "Owner (registered by another wallet)" : "Registrant"}
                            </span>
                            {row.saleOpen !== null ? (
                              <span className={cn("rounded-full border px-2 py-0.5 text-[10.5px] font-medium", row.saleOpen ? "border-emerald-500/30 text-emerald-300" : "border-line text-mute")}>
                                {row.saleOpen ? "Sale open" : "Sale paused"}
                              </span>
                            ) : null}
                          </h3>
                          <p className="mt-1 font-mono text-xs text-faint">
                            {shortAddress(row.address)}
                            {row.symbol ? " · " + row.symbol : ""}
                            {row.category ? " · " + row.category : ""}
                          </p>
                          {row.meta?.description ? (
                            <p className="mt-2 line-clamp-2 max-w-[560px] text-[12.5px] leading-5 text-mute">{row.meta.description}</p>
                          ) : null}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {(() => {
                          const soldOut = row.minted !== null && row.supply !== null && row.supply > 0 && row.minted >= row.supply;
                          // Owner reserve / owner-only mint works while the
                          // public sale is closed (and while delisted: that
                          // blocks paid PLUCO minting/discovery, not the
                          // owner's own mint). Labels say exactly that.
                          const ownerCanCreate = isOwner && (row.caps.ownerReserve || row.caps.ownerOnlyMint);
                          const gate = soldOut
                            ? "Sold out — supply reached"
                            : row.active === null && !ownerCanCreate
                              ? "Registry status unknown — refresh before creating items"
                              : !row.active && !ownerCanCreate
                                ? "Delisted — relist to create items"
                                : row.saleOpen === false && !ownerCanCreate
                                  ? "Sale closed — only the collection owner can create reserve pieces"
                                  : null;
                          const label = row.caps.ownerOnlyMint
                            ? "Create item (owner-only mint)"
                            : row.saleOpen === false && ownerCanCreate
                              ? "Create item (owner reserve — sale closed)"
                              : !row.active && ownerCanCreate
                                ? "Create item (owner reserve — delisted)"
                                : "Create item";
                          return gate ? (
                            <span className="inline-flex flex-col items-start gap-0.5">
                              <span aria-disabled="true" className="btn-secondary cursor-not-allowed opacity-40"><Plus size={13} aria-hidden="true" /> Create item</span>
                              <span className="text-[10.5px] text-faint">{gate}</span>
                            </span>
                          ) : (
                            <span className="inline-flex flex-col items-start gap-0.5">
                              <Link href={"/mint?collection=" + row.address} className="btn-secondary"><Plus size={13} aria-hidden="true" /> {label}</Link>
                              {row.saleOpen === false && ownerCanCreate ? (
                                <span className="text-[10.5px] text-faint">Public sale stays closed; reserve pieces mint to you without the mint price.</span>
                              ) : null}
                            </span>
                          );
                        })()}
                        <button
                          type="button"
                          aria-expanded={isEditing}
                          onClick={() => openEditor(row)}
                          className={cn("btn-secondary", isEditing && "border-paper text-paper")}
                        >
                          <Settings2 size={13} aria-hidden="true" /> Settings
                        </button>
                        <Link href={"/collections/" + row.address + "/"} className="btn-secondary">
                          View <ArrowUpRight size={13} aria-hidden="true" />
                        </Link>
                      </div>
                    </div>

                    <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-4 text-center sm:grid-cols-3 lg:grid-cols-6">
                      {[
                        { label: "Items", value: row.minted === null ? "—" : compact(row.minted) + (row.supply ? " / " + compact(row.supply) : "") },
                        { label: "Floor", value: summary?.floorEth == null ? "—" : formatEth(summary.floorEth) + " ETH" },
                        { label: "Listed", value: summary ? compact(summary.listedCount) : "—" },
                        { label: "Recent sales", value: stats === null ? "—" : compact(stats.sales) },
                        { label: "Recent volume", value: stats === null ? "—" : formatEth(stats.volumeEth) + " ETH" },
                        { label: "Royalty", value: row.royaltyPercent === null ? "—" : row.royaltyPercent + "%" },
                      ].map((stat) => (
                        <div key={stat.label}>
                          <dt className="text-[10px] uppercase tracking-[.1em] text-faint">{stat.label}</dt>
                          <dd className="num mt-1 flex items-center justify-center gap-1 text-[13px] font-semibold text-paper">
                            {stat.label === "Floor" && summary?.floorEth != null ? <EthIcon size={9} className="text-accent-2" /> : null}
                            {stat.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                    <p className="mt-3 text-[11.5px] text-faint">
                      {row.price === null ? "No primary mint price on this contract." : "Primary mint price " + formatEth(Number(row.price)) + " ETH (fixed at deploy)."}
                      {" "}Supply and price cannot be changed after deployment.
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-line bg-ink/40 p-3.5">
                      <div>
                        <p className="text-[11px] uppercase tracking-[.12em] text-faint">Primary mint proceeds (collection contract)</p>
                        <p className="num mt-1 text-[16px] font-semibold text-paper">
                          {row.contractBalance === null ? "— unknown" : <span title={formatEther(row.contractBalance) + " ETH"}>{formatEth(Number(formatEther(row.contractBalance)))} ETH</span>}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-5 text-faint">
                          {row.caps.label}.{" "}
                          {row.caps.withdraw === "none"
                            ? "This contract has no proceeds withdraw function and no public mint, so there is nothing to withdraw here."
                            : row.caps.withdraw === "proceeds"
                              ? "Proceeds balance " + (row.proceedsBalance === null ? "unknown" : formatEther(row.proceedsBalance) + " ETH") +
                                " via withdrawProceeds; treasury-fee credits for this wallet " +
                                (row.collectionCredits === null ? "unknown" : formatEther(row.collectionCredits) + " ETH") + " via withdraw()."
                              : row.caps.withdraw === "unknown"
                                ? "Withdraw variant unverified — the button is hidden rather than left to revert."
                                : row.contractBalance === null
                                  ? "The collection contract balance could not be read; unknown is not zero."
                                  : "ETH held by the collection contract itself (separate from marketplace credits above)."}
                          {!isOwner && row.caps.withdraw !== "none" ? " Only the collection owner wallet can withdraw proceeds." : ""}
                        </p>
                      </div>
                      {row.caps.withdraw === "none" || row.caps.withdraw === "unknown" ? null : (
                      <button
                        type="button"
                        disabled={busy !== "" || (row.caps.withdraw === "proceeds"
                          ? !(isOwner && (row.proceedsBalance ?? BigInt(0)) > BigInt(0)) && !((row.collectionCredits ?? BigInt(0)) > BigInt(0))
                          : !isOwner || row.contractBalance === null || row.contractBalance <= BigInt(0))}
                        onClick={() =>
                          void runTx(
                            "collection-withdraw-" + row.address,
                            async () => {
                              // Fresh balance + owner at send time.
                              const read = getBaseProvider();
                              const [freshBalance, freshOwner] = await Promise.all([
                                read.getBalance(row.address),
                                new Contract(row.address, COLLECTION_READ, read).owner().then((v: string) => String(v)).catch(() => ""),
                              ]);
                              if (!account || freshOwner.toLowerCase() !== account.toLowerCase()) {
                                void refresh(true);
                                throw new Error("Collection owner is now " + (freshOwner || "unreadable") + ", not this wallet. Nothing was sent.");
                              }
                              const collection = await signerContract(row.address, COLLECTION_WRITE);
                              if (row.caps.withdraw === "proceeds") {
                                // V2: owner proceeds via withdrawProceeds(address);
                                // this wallet's fee credits via withdraw().
                                const probe = new Contract(row.address, COLLECTION_PROBE, read);
                                const [proceeds, creditsNow] = await Promise.all([
                                  probe.proceedsBalance().then((v: bigint) => BigInt(v)).catch(() => null),
                                  probe.credits(account).then((v: bigint) => BigInt(v)).catch(() => null),
                                ]);
                                if (isOwner && proceeds !== null && proceeds > BigInt(0)) {
                                  withdrawAmount.current = proceeds;
                                  const fn = collection.getFunction("withdrawProceeds(address)");
                                  await fn.staticCall(account);
                                  return fn(account);
                                }
                                if (creditsNow !== null && creditsNow > BigInt(0)) {
                                  withdrawAmount.current = creditsNow;
                                  const fn = collection.getFunction("withdraw()");
                                  await fn.staticCall();
                                  return fn();
                                }
                                throw new Error("No withdrawable proceeds or credits on this V2 collection right now.");
                              }
                              if (freshBalance <= BigInt(0)) throw new Error("This collection contract holds no ETH to withdraw right now.");
                              withdrawAmount.current = freshBalance;
                              const fn = collection.getFunction("withdraw(address)");
                              await fn.staticCall(account);
                              return fn(account);
                            },
                            () => "Primary mint proceeds withdrawn from " + row.name + " to your connected wallet: exactly " + formatEthExact(withdrawAmount.current) + " ETH."
                          )
                        }
                        className="btn-secondary disabled:opacity-40"
                      >
                        {busy === "collection-withdraw-" + row.address ? <Loader2 size={13} className="animate-spin" aria-hidden="true" /> : <ArrowDownToLine size={13} aria-hidden="true" />}
                        {busy === "collection-withdraw-" + row.address ? "Withdrawing…" : row.caps.withdraw === "proceeds" ? "Withdraw proceeds/credits" : "Withdraw to my wallet"}
                      </button>
                      )}
                    </div>

                    {isEditing ? (
                      <div className="mt-5 space-y-6 border-t border-line pt-5">
                        <div>
                          <h4 className="text-[14px] font-semibold">Collection profile</h4>
                          <p className="mt-1 text-[12px] leading-5 text-mute">
                            Square collection artwork (1:1), banner, description and links. Saving
                            publishes the standard metadata, updates the registry, and sets the same
                            artwork onchain (contractURI) where the collection contract supports it,
                            so it shows on BaseScan, OpenSea and wallets too.
                          </p>
                          <div className="mt-4">
                            <CollectionProfileFields value={profileForm} onChange={setProfileForm} />
                          </div>
                          <button
                            type="button"
                            disabled={busy !== ""}
                            onClick={() => void saveProfile(row)}
                            className="btn mt-4 disabled:opacity-40"
                          >
                            {busy === "profile-" + row.address ? <Loader2 size={13} className="animate-spin" aria-hidden="true" /> : <Save size={13} aria-hidden="true" />}
                            {busy === "profile-" + row.address ? "Saving…" : "Save profile"}
                          </button>
                          {profileRetry && profileRetry.address.toLowerCase() === row.address.toLowerCase() ? (
                            <div role="alert" className="mt-3 border border-line bg-ink/40 p-3 text-[12px] leading-5 text-body">
                              <p>The registry profile is published, but contractURI was not set. Retry only that step with the saved URI — no re-upload, no registry repeat.</p>
                              <button type="button" disabled={busy !== ""} onClick={() => void retryContractUri(row)}
                                className="btn-secondary mt-2 disabled:opacity-40">
                                {busy === "contracturi-" + row.address ? <Loader2 size={13} className="animate-spin" aria-hidden="true" /> : <RefreshCw size={13} aria-hidden="true" />}
                                Retry contractURI only
                              </button>
                            </div>
                          ) : null}
                        </div>

                        <div className="grid gap-6 lg:grid-cols-2">
                          <div>
                            <h4 className="text-[14px] font-semibold">Visibility &amp; sale</h4>
                            <p className="mt-1 text-[12px] leading-5 text-mute">
                              Registry visibility controls whether the collection appears in PLUCO
                              discovery. Sale state controls primary minting where the contract supports it.
                            </p>
                            {row.active && confirmDelist === row.address ? (
                              <p role="alert" className="mt-2 border border-line bg-ink/40 p-3 text-[12px] leading-5 text-gold">
                                Delisting hides this collection from PLUCO discovery and makes its existing marketplace
                                listings unbuyable (the marketplace checks registry status at purchase) until you relist.
                                The tokens and listings themselves are not deleted.
                              </p>
                            ) : null}
                            <div className="mt-3 flex flex-wrap gap-2">
                              {row.active && confirmDelist !== row.address ? (
                                <button type="button" disabled={busy !== ""} onClick={() => setConfirmDelist(row.address)} className="btn-secondary disabled:opacity-40">
                                  <EyeOff size={13} aria-hidden="true" /> Delist collection
                                </button>
                              ) : null}
                              {row.active === null ? (
                                <span className="text-[12px] text-gold">Registry status could not be read — refresh before changing visibility.</span>
                              ) : (!row.active || confirmDelist === row.address) ? (
                              <button
                                type="button"
                                disabled={busy !== ""}
                                onClick={() =>
                                  void runTx(
                                    "active-" + row.address,
                                    async () => {
                                      const config = await loadChainConfig();
                                      const registry = await signerContract(config.registry, REGISTRY_ABI);
                                      await registry.setActive.staticCall(row.address, !row.active);
                                      return registry.setActive(row.address, !row.active);
                                    },
                                    row.active ? "Collection delisted from the registry." : "Collection relisted in the registry."
                                  )
                                }
                                className="btn-secondary disabled:opacity-40"
                              >
                                {busy === "active-" + row.address ? <Loader2 size={13} className="animate-spin" aria-hidden="true" /> : row.active ? <EyeOff size={13} aria-hidden="true" /> : <Eye size={13} aria-hidden="true" />}
                                {busy === "active-" + row.address ? "Confirming…" : row.active ? "Confirm delist" : "Relist collection"}
                              </button>
                              ) : null}
                              {row.active && confirmDelist === row.address ? (
                                <button type="button" disabled={busy !== ""} onClick={() => setConfirmDelist(null)} className="btn-secondary disabled:opacity-40">
                                  Keep listed
                                </button>
                              ) : null}
                              {isOwner && row.saleOpen !== null && row.caps.saleToggle ? (
                                <button
                                  type="button"
                                  disabled={busy !== ""}
                                  onClick={() =>
                                    void runTx(
                                      "sale-" + row.address,
                                      async () => {
                                        const collection = await signerContract(row.address, COLLECTION_WRITE);
                                        await collection.setSaleOpen.staticCall(!row.saleOpen);
                                        return collection.setSaleOpen(!row.saleOpen);
                                      },
                                      row.saleOpen ? "Primary sale paused." : "Primary sale opened."
                                    )
                                  }
                                  className="btn-secondary disabled:opacity-40"
                                >
                                  {busy === "sale-" + row.address ? <Loader2 size={13} className="animate-spin" aria-hidden="true" /> : row.saleOpen ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
                                  {busy === "sale-" + row.address ? "Confirming…" : row.saleOpen ? "Pause primary sale" : "Open primary sale"}
                                </button>
                              ) : null}
                            </div>
                            {!isOwner ? (
                              <p className="mt-2 text-[11.5px] text-faint">
                                This wallet registered the collection but is not its current owner; sale and royalty controls need the owner wallet.
                              </p>
                            ) : null}
                            {!row.caps.saleToggle ? (
                              <p className="mt-2 text-[11.5px] text-faint">{row.caps.label}: no primary-sale toggle on this contract, so no sale control is shown.</p>
                            ) : null}
                          </div>

                          <div>
                            <h4 className="text-[14px] font-semibold">Creator royalties</h4>
                            <p className="mt-1 text-[12px] leading-5 text-mute">
                              EIP-2981 royalty on resales, currently{" "}
                              {row.royaltyPercent === null ? "unavailable" : row.royaltyPercent + "%"}
                              {row.royaltyReceiver ? <> to <span className="break-all font-mono text-[11px]">{row.royaltyReceiver}</span></> : " (receiver unavailable)"}.
                              Marketplaces decide whether to honor it. 20% is the PLUCO UI cap.
                              {!row.caps.royaltyEditable ? " This contract's royalty is fixed at deploy (no setDefaultRoyalty), so royalty editing is disabled rather than left to revert." : ""}
                              {" "}Royalties on PLUCO sales are credited to the receiver address on the marketplace contract — that address must withdraw them (Studio → Marketplace proceeds when connected as the receiver).
                            </p>
                            <div className="mt-3 grid gap-3 sm:grid-cols-[120px_1fr]">
                              <label className="block">
                                <span className="text-xs text-body">Royalty % <span className="text-faint">(max 20%, PLUCO UI cap)</span></span>
                                <input
                                  value={royaltyInput}
                                  disabled={!isOwner}
                                  onChange={(event) => setRoyaltyInput(event.target.value)}
                                  inputMode="decimal"
                                  placeholder="7.5"
                                  className="focus-ring mt-2 h-11 w-full rounded-lg border border-line bg-ink px-3 py-2 text-sm text-paper"
                                />
                              </label>
                              <label className="block">
                                <span className="text-xs text-body">Receiver</span>
                                <input
                                  value={royaltyReceiver}
                                  disabled={!isOwner}
                                  onChange={(event) => { setRoyaltyReceiver(event.target.value); setRoyaltyReceiverConfirmedFor(""); }}
                                  placeholder="0x…"
                                  className="focus-ring mt-2 h-11 w-full rounded-lg border border-line bg-ink px-3 py-2 font-mono text-xs text-paper"
                                />
                              </label>
                            </div>
                            {royaltyReceiver.trim() && (!row.royaltyReceiver || royaltyReceiver.trim().toLowerCase() !== row.royaltyReceiver.toLowerCase()) ? (
                              <label className="mt-3 flex items-start gap-2 text-[12px] leading-5 text-gold">
                                <input type="checkbox" checked={royaltyReceiverConfirmedFor === royaltyConfirmKey(row)} disabled={!isOwner}
                                  onChange={(event) => setRoyaltyReceiverConfirmedFor(event.target.checked ? royaltyConfirmKey(row) : "")} className="mt-1" />
                                <span>
                                  {row.royaltyReceiver
                                    ? <>Receiver changed from the current onchain receiver ({shortAddress(row.royaltyReceiver)}).</>
                                    : "Current receiver is unreadable or unset."}
                                  {" "}I confirm future royalties should go to the new address above.
                                </span>
                              </label>
                            ) : null}
                            <button
                              type="button"
                              disabled={busy !== "" || !isOwner || !row.caps.royaltyEditable}
                              onClick={() => void saveRoyalty(row)}
                              className="btn-secondary mt-3 disabled:opacity-40"
                            >
                              {busy === "royalty-" + row.address ? <Loader2 size={13} className="animate-spin" aria-hidden="true" /> : <Save size={13} aria-hidden="true" />}
                              {busy === "royalty-" + row.address ? "Confirming…" : "Save royalty"}
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

    </div>
  );
}
