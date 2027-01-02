"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Interface, type InterfaceAbi } from "ethers";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Loader2, Plus, RefreshCw, Sparkles, TriangleAlert } from "lucide-react";
import { PageHero } from "@/components/layout/page-hero";
import { ArtworkUploader } from "@/components/ui/artwork-uploader";
import { WalletButtons } from "@/components/account/wallet-buttons";
import { useWallet } from "@/components/account/wallet-provider";
import { trackWalletActivity } from "@/lib/wallet/activity";
import { formatEth, isAddress, loadChainConfig, networkFor, short, type ChainConfig } from "@/lib/chain-config";
import { collectionPageUrl } from "@/lib/artwork";
import { verifyPublicTokenMetadata } from "@/lib/metadata-validation";
import { verifyMintReceipt } from "@/lib/mint-receipt";
import { Contract } from "ethers";
import { getBaseProvider } from "@/lib/rpc";
import { isResolvableIpfs } from "@/lib/market/uri";
import { formatEthExact } from "@/lib/market/format";
import { classifyTxError } from "@/lib/tx-errors";
import { classifyCollection, mintFeeBlockReason, uriAlreadyMinted, verifySha256Pin, type CollectionCapabilities } from "@/components/creator/batch-c-core";
import { COLLECTION_ARTIFACT } from "@/lib/contracts";
import { classifyProbeFailure, probeCall } from "@/lib/market/probe-core";
import { staticCallOrThrow } from "@/lib/market/trade-preflight";

const FEE_INTERFACE = new Interface([
  "function feeBps() view returns (uint96)",
  "function treasury() view returns (address)",
]);

const PROBE_INTERFACE = new Interface([
  "function totalMinted() view returns (uint256)",
  "function totalSupply() view returns (uint256)",
  "function maxSupply() view returns (uint256)",
  "function MAX_SUPPLY() view returns (uint256)",
  "function saleOpen() view returns (bool)",
  "function mintPrice() view returns (uint256)",
  "function owner() view returns (address)",
  "function name() view returns (string)",
  "function maxPerWallet() view returns (uint256)",
  "function proceedsBalance() view returns (uint256)",
  "function feeBps() view returns (uint96)",
  "function tokenURI(uint256 tokenId) view returns (string)",
  "function mint(string uri) returns (uint256)",
]);
const MINTED_URIS_KEY = "pluco:minted-uris:v1";
function loadMintedUris(contract: string): string[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(MINTED_URIS_KEY) || "{}") as Record<string, unknown>;
    const rows = parsed[contract.toLowerCase()];
    return Array.isArray(rows) ? rows.filter((r): r is string => typeof r === "string") : [];
  } catch { return []; }
}
function recordMintedUri(contract: string, uri: string) {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(MINTED_URIS_KEY) || "{}") as Record<string, string[]>;
    const key = contract.toLowerCase();
    parsed[key] = [...new Set([...(parsed[key] ?? []), uri])].slice(-500);
    window.localStorage.setItem(MINTED_URIS_KEY, JSON.stringify(parsed));
  } catch { /* scan still guards */ }
}
const READS = ["totalMinted", "maxSupply", "saleOpen", "mintPrice", "owner", "name", "maxPerWallet"] as const;
const PENDING_MINT_KEY = "pluco:pending-mint:v1";
const PENDING_MINTS_KEY = "pluco:pending-mints:v2";
type PendingMint = { hash: string; contract: string; uri: string; account: string; kind: "mint" | "reserve"; createdAt: number };

/** Records are keyed per collection + metadata URI, never single-slot. */
function pendingMintKey(record: Pick<PendingMint, "contract" | "uri">): string {
  return record.contract.toLowerCase() + "\n" + record.uri;
}

function validPendingMint(value: unknown): PendingMint | null {
  if (!value || typeof value !== "object") return null;
  const r = value as Record<string, unknown>;
  const address = (v: unknown) =>
    typeof v === "string" && /^0x[0-9a-fA-F]{40}$/.test(v) &&
    v.toLowerCase() !== "0x0000000000000000000000000000000000000000";
  if (
    typeof r.hash !== "string" || !/^0x[0-9a-fA-F]{64}$/.test(r.hash) ||
    !address(r.contract) ||
    typeof r.uri !== "string" || !r.uri.trim() || r.uri.length > 2048 ||
    !address(r.account) ||
    (r.kind !== "mint" && r.kind !== "reserve") ||
    typeof r.createdAt !== "number" || !Number.isFinite(r.createdAt) || r.createdAt <= 0
  ) {
    return null;
  }
  return {
    hash: r.hash, contract: r.contract as string, uri: r.uri,
    account: r.account as string, kind: r.kind, createdAt: r.createdAt,
  };
}

function loadPendingMints(): PendingMint[] {
  try {
    const byKey = new Map<string, PendingMint>();
    const raw = window.localStorage.getItem(PENDING_MINTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      if (parsed && typeof parsed === "object") {
        for (const value of Object.values(parsed)) {
          const record = validPendingMint(value);
          if (record) byKey.set(pendingMintKey(record), record);
        }
      }
    }
    const legacyRaw = window.localStorage.getItem(PENDING_MINT_KEY);
    if (legacyRaw) {
      const legacy = validPendingMint(JSON.parse(legacyRaw));
      if (legacy && !byKey.has(pendingMintKey(legacy))) byKey.set(pendingMintKey(legacy), legacy);
      window.localStorage.removeItem(PENDING_MINT_KEY);
      storePendingMints([...byKey.values()]);
    }
    return [...byKey.values()].sort((a, b) => a.createdAt - b.createdAt);
  } catch { return []; }
}

function storePendingMints(records: PendingMint[]) {
  try {
    const byKey: Record<string, PendingMint> = {};
    for (const record of records) byKey[pendingMintKey(record)] = record;
    if (records.length) window.localStorage.setItem(PENDING_MINTS_KEY, JSON.stringify(byKey));
    else window.localStorage.removeItem(PENDING_MINTS_KEY);
  } catch { /* in-page state still guards this session */ }
}

function encodeRead(contractInterface: Interface, functionName: typeof READS[number]): string {
  return contractInterface.encodeFunctionData(functionName);
}

/**
 * Mint reads go through the explicit Base provider, never the wallet's
 * provider: a wallet on another chain (or disconnected) must not change
 * what Base reports about supply, price, fee split or receipts. The
 * wallet provider is used only to sign/send and to assert chain+account.
 */
function baseCall(to: string, data: string, from?: string, value?: bigint): Promise<string> {
  return getBaseProvider().call({ to, data, from, value });
}

async function baseReceipt(hash: string) {
  const receipt = await getBaseProvider().getTransactionReceipt(hash);
  if (!receipt) return null;
  return {
    status: receipt.status === 1 ? "0x1" : "0x0",
    logs: receipt.logs.map((log) => ({ address: log.address, topics: [...log.topics], data: log.data })),
  };
}

/** verifyMintReceipt's read interface, backed by the Base provider. */
const baseRpcAdapter = {
  async request(args: { method: string; params?: readonly unknown[] | object }): Promise<unknown> {
    const params = (args.params ?? []) as unknown[];
    if (args.method === "eth_call") {
      const tx = params[0] as { to: string; data: string; from?: string; value?: string };
      return baseCall(tx.to, tx.data, tx.from, tx.value ? BigInt(tx.value) : undefined);
    }
    if (args.method === "eth_getTransactionReceipt") {
      return baseReceipt(String(params[0]));
    }
    throw new Error("Unsupported Base read: " + args.method);
  },
};

export default function MintPage() {
  const router = useRouter();
  const { account, provider, switchChain, switchToBase, onBase, error } = useWallet();
  const [config, setConfig] = useState<ChainConfig | null>(null);
  const [contractInterface, setContractInterface] = useState<Interface | null>(null);
  const [artifactError, setArtifactError] = useState("");
  const [artifactNonce, setArtifactNonce] = useState(0);
  const [ownCollectionsError, setOwnCollectionsError] = useState("");
  const [selectedContract, setSelectedContract] = useState("");
  const [uri, setUri] = useState("");
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const [unknownRegistryAck, setUnknownRegistryAck] = useState("");
  const [status, setStatus] = useState("");
  const [txHash, setTxHash] = useState<string | null>(null);
  const [refresh, setRefresh] = useState(0);
  const [ownCollections, setOwnCollections] = useState<{ address: string; name: string }[]>([]);
  const [manualContract, setManualContract] = useState("");
  const [pendingMints, setPendingMints] = useState<PendingMint[]>([]);

  function upsertPendingMint(input: Omit<PendingMint, "createdAt"> & { createdAt?: number }) {
    const record: PendingMint = { ...input, createdAt: input.createdAt ?? Date.now() };
    setPendingMints((current) => {
      const next = [...current.filter((row) => pendingMintKey(row) !== pendingMintKey(record)), record];
      storePendingMints(next);
      return next;
    });
  }
  function removePendingMint(record: Pick<PendingMint, "contract" | "uri">) {
    setPendingMints((current) => {
      const next = current.filter((row) => pendingMintKey(row) !== pendingMintKey(record));
      storePendingMints(next);
      return next;
    });
  }
  const [ownerPaidConfirmed, setOwnerPaidConfirmed] = useState(false);
  const [uploaderNonce, setUploaderNonce] = useState(0);
  const [lastCreated, setLastCreated] = useState<{ tokenId: string; kind: string } | null>(null);
  const [dupCheck, setDupCheck] = useState<{ key: string; state: "checking" | "found" | "clear" | "partial"; tokenId: string } | null>(null);
  // Explicit acknowledgement for a partial duplicate scan, keyed to the
  // exact collection + URI it was ticked for.
  const [partialDupAck, setPartialDupAck] = useState("");
  const [forgetPendingKey, setForgetPendingKey] = useState("");
  const [registryInfo, setRegistryInfo] = useState<{
    contract: string;
    state: "loading" | "active" | "inactive" | "unregistered" | "unknown";
    name: string;
    artist: string;
  } | null>(null);

  const contract = selectedContract || config?.originals || "";
  useEffect(() => { queueMicrotask(() => { setOwnerPaidConfirmed(false); setLastCreated(null); }); }, [contract]);
  const net = config ? networkFor(config.chainId) : null;
  const readContext = useMemo(() => ({ contract, account }), [contract, account]);
  const [snapshot, setSnapshot] = useState<{
    context: typeof readContext;
    data: { minted: number; supply: number; open: boolean; priceWei: bigint; owner: string; name: string; maxPerWallet: number | null; mintedByYou: number | null; feeBps: bigint | null; treasury: string | null; caps: CollectionCapabilities } | null;
    error: string | null;
  } | null>(null);
  const current = snapshot?.context === readContext ? snapshot : null;
  const minted = current?.data?.minted ?? null;
  const supply = current?.data?.supply ?? null;
  const open = current?.data?.open ?? null;
  const priceWei = current?.data?.priceWei ?? BigInt(0);
  const priceLoaded = current?.data != null;
  const isCollectionOwner = Boolean(account && current?.data?.owner && account.toLowerCase() === current.data.owner.toLowerCase());
  const caps = current?.data?.caps ?? null;

  useEffect(() => {
    void loadChainConfig().then(setConfig);
    const requested = new URLSearchParams(window.location.search).get("collection");
    if (requested && /^0x[0-9a-fA-F]{40}$/.test(requested)) {
      queueMicrotask(() => setSelectedContract(requested));
    } else if (requested) {
      queueMicrotask(() => setStatus("That collection link is not a valid contract address, so the reference collection is shown instead."));
    }
  }, []);

  useEffect(() => {
    let live = true;
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
    void fetch(basePath + COLLECTION_ARTIFACT.path)
      .then(async (response) => {
        if (!response.ok) throw new Error("The verified collection ABI could not be loaded.");
        const bytes = await response.arrayBuffer();
        // Verify the exact fetched bytes against the pinned SHA-256
        // before trusting the ABI mint transactions are encoded with.
        if (!(await verifySha256Pin(bytes, COLLECTION_ARTIFACT.sha256))) {
          throw new Error("The collection artifact hash does not match the pinned SHA-256; refusing it.");
        }
        return JSON.parse(new TextDecoder().decode(bytes)) as { abi?: unknown };
      })
      .then((artifact: { abi?: unknown }) => {
        if (!live) return;
        if (!Array.isArray(artifact.abi)) throw new Error("The collection artifact does not contain an ABI.");
        setContractInterface(new Interface(artifact.abi as InterfaceAbi));
        setArtifactError("");
      })
      .catch(() => {
        if (!live) return;
        setContractInterface(null);
        setArtifactError("The collection contract could not be loaded, so minting is unavailable right now.");
      });
    return () => { live = false; };
  }, [artifactNonce]);

  useEffect(() => {
    const saved = loadPendingMints();
    if (saved.length) queueMicrotask(() => setPendingMints(saved));
  }, []);

  useEffect(() => {
    if (!pendingMints.length) return;
    let live = true;
    for (const record of pendingMints) {
      void (async () => {
        try {
          const receipt = await baseReceipt(record.hash);
          if (!live || !receipt) return;
          if (receipt.status !== "0x1") {
            removePendingMint(record);
            setStatus("Your earlier mint transaction did not confirm successfully, so that metadata URI can be retried.");
            setRefresh((value) => value + 1);
            return;
          }
          // Confirmed: clear only after the receipt verifies as this mint.
          if (!contractInterface) return;
          const tokenId = await verifyMintReceipt({
            receipt,
            contractInterface,
            contract: record.contract,
            recipient: record.account,
            metadataUri: record.uri,
            provider: baseRpcAdapter,
          });
          if (!live) return;
          removePendingMint(record);
          recordMintedUri(record.contract, record.uri);
          setStatus("Your earlier mint confirmed and verified on Base (token #" + tokenId + "). Its metadata URI must not be minted again for the same piece.");
          setRefresh((value) => value + 1);
        } catch {
          // Keep the pending guard until the receipt is readable and verified.
        }
      })();
    }
    return () => { live = false; };
  }, [pendingMints, contractInterface]);

  // Registry verification for the selected collection (active? name? artist?).
  useEffect(() => {
    if (!contract || !config?.registry) return;
    let live = true;
    queueMicrotask(() => { if (live) setRegistryInfo({ contract, state: "loading", name: "", artist: "" }); });
    void (async () => {
      try {
        const read = getBaseProvider();
        const registry = new Contract(config.registry, [
          "function isRegistered(address collection) view returns(bool)",
          "function isActive(address collection) view returns(bool)",
          "function get(address collection) view returns((address collection, address artist, string name, string category, string metadataURI, uint64 registeredAt, bool active))",
        ], read);
        const [registered, active, row] = await Promise.all([
          registry.isRegistered(contract).catch(() => null),
          registry.isActive(contract).catch(() => null),
          registry.get(contract).catch(() => null),
        ]);
        if (!live) return;
        if (registered === null && active === null) {
          setRegistryInfo({ contract, state: "unknown", name: "", artist: "" });
          return;
        }
        setRegistryInfo({
          contract,
          state: !registered ? "unregistered" : active ? "active" : "inactive",
          name: row ? String(row[2] ?? "") : "",
          artist: row ? String(row[1] ?? "") : "",
        });
      } catch {
        if (live) setRegistryInfo({ contract, state: "unknown", name: "", artist: "" });
      }
    })();
    return () => { live = false; };
  }, [contract, config]);

  // Creator's own collections, for the create-item picker.
  useEffect(() => {
    queueMicrotask(() => { setOwnCollections([]); setOwnCollectionsError(""); setOwnerPaidConfirmed(false); });
    if (!account || !config?.registry) return;
    let live = true;
    void (async () => {
      try {
        const read = getBaseProvider();
        const registry = new Contract(
          config.registry,
          [
            "function collectionsByArtist(address artist) view returns(address[])",
            "function get(address collection) view returns((address collection, address artist, string name, string category, string metadataURI, uint64 registeredAt, bool active))",
          ],
          read
        );
        const addresses = (await registry.collectionsByArtist(account)) as string[];
        const rows = await Promise.all(
          addresses.map(async (address) => {
            const registered = await registry.get(address).catch(() => null);
            return { address, name: registered ? String(registered[2] || address) : address };
          })
        );
        if (live) {
          setOwnCollections(rows);
          setOwnCollectionsError("");
        }
      } catch {
        if (live) {
          setOwnCollections([]);
          setOwnCollectionsError("Your registered collections could not be read from Base, so the collection picker is unavailable. The selected collection below is still usable.");
        }
      }
    })();
    return () => {
      live = false;
    };
  }, [account, config]);

  useEffect(() => {
    const { contract, account } = readContext;
    if (!contract || !contractInterface) return;
    let active = true;
    const id = window.setTimeout(() => {
      setSnapshot({ context: readContext, data: null, error: null });
      void (async () => {
        try {
          // Explicit Base provider reads: mint details load whether or
          // not a wallet is connected, and whatever chain it is on.
          const call = (data: string) => baseCall(contract, data);
          const probe = (fn: string) => probeCall(() => call(PROBE_INTERFACE.encodeFunctionData(fn)));
          const [totalMinted, totalSupply, maxSupply, maxSupplyConst, saleOpenRaw, mintPriceRaw, ownerRaw, nameRaw, maxPerWalletRaw, proceedsRaw] =
            await Promise.all(["totalMinted","totalSupply","maxSupply","MAX_SUPPLY","saleOpen","mintPrice","owner","name","maxPerWallet","proceedsBalance"].map(probe));
          // RPC failure is unknown, never absent: essential reads that
          // RPC-failed block with a retry error instead of classifying
          // the collection as a different kind.
          if (ownerRaw.status === "rpc-error") throw new Error("owner unknown");
          if (ownerRaw.status === "absent") throw new Error("owner absent");
          if (saleOpenRaw.status === "rpc-error" || mintPriceRaw.status === "rpc-error") {
            throw new Error("sale state unknown");
          }
          const [feeProbe, treasuryProbe] = await Promise.all([
            probeCall(() => call(FEE_INTERFACE.encodeFunctionData("feeBps"))),
            probeCall(() => call(FEE_INTERFACE.encodeFunctionData("treasury"))),
          ]);
          if (feeProbe.status === "rpc-error" || treasuryProbe.status === "rpc-error") {
            throw new Error("fee split unknown");
          }
          const feeBps = feeProbe.status === "ok" ? BigInt(feeProbe.value) : null;
          const treasury = treasuryProbe.status === "ok" ? "0x" + String(treasuryProbe.value).slice(-40) : null;
          // classifyCollection contract: true = present, false = absent
          // (reverted), null = unknown (RPC failure).
          const present = (result: { status: string }) =>
            result.status === "ok" ? true : result.status === "absent" ? false : null;
          const caps = classifyCollection({
            saleOpen: present(saleOpenRaw),
            mintPrice: present(mintPriceRaw),
            totalMinted: present(totalMinted),
            totalSupply: present(totalSupply),
            maxSupplyConst: present(maxSupplyConst),
            proceedsBalance: present(proceedsRaw),
            feeBps: present(feeProbe),
          });
          const okValue = (result: { status: string; value?: string }) =>
            result.status === "ok" ? (result.value as string) : null;
          const mintedRaw = okValue(totalMinted) ?? okValue(totalSupply);
          const supplyRaw = okValue(maxSupply) ?? okValue(maxSupplyConst);
          if (mintedRaw === null || supplyRaw === null) throw new Error("supply unknown or absent");
          let collectionName = "";
          try { collectionName = nameRaw.status === "ok" ? String(PROBE_INTERFACE.decodeFunctionResult("name", nameRaw.value)[0] ?? "") : ""; } catch { collectionName = ""; }
          const mintedByYou = account && caps.paidMint
            ? await call(contractInterface.encodeFunctionData("mintedBy", [account]))
                .then((value) => Number(BigInt(value))).catch(() => null)
            : null;
          const data = {
            minted: Number(BigInt(mintedRaw)),
            supply: Number(BigInt(supplyRaw)),
            open: saleOpenRaw.status === "ok" && BigInt(saleOpenRaw.value) === BigInt(1),
            priceWei: mintPriceRaw.status === "ok" ? BigInt(mintPriceRaw.value) : BigInt(0),
            owner: "0x" + String(ownerRaw.value).slice(-40),
            name: collectionName,
            maxPerWallet: maxPerWalletRaw.status === "ok" ? Number(BigInt(maxPerWalletRaw.value)) : null,
            mintedByYou, feeBps, treasury, caps,
          };
          if (active) setSnapshot({ context: readContext, data, error: null });
        } catch {
          if (active) setSnapshot({ context: readContext, data: null, error: "Could not load mint details from Base. The collection state is unknown, not absent — retry in a moment." });
        }
      })();
    }, 0);
    return () => { active = false; window.clearTimeout(id); };
  }, [readContext, refresh, contractInterface]);

  const soldOut = minted !== null && supply !== null && supply > 0 && minted >= supply;
  const feeBlock = current?.data ? mintFeeBlockReason(current.data.feeBps, current.data.treasury) : null;
  const registryForContract = registryInfo?.contract.toLowerCase() === contract.toLowerCase() ? registryInfo : null;
  const registryBlocksMint = registryForContract?.state === "inactive" || registryForContract?.state === "unregistered";
  const pendingForUri = pendingMints.find(
    (row) => uri.trim() && row.uri === uri.trim() && row.contract.toLowerCase() === contract.toLowerCase()
  ) ?? null;
  const pendingBlocksUri = Boolean(
    pendingForUri && account && pendingForUri.account.toLowerCase() === account.toLowerCase()
  );

  /** Chain + account must still be exactly what the UI showed, checked
   *  immediately before sending (wallets can switch mid-flow). */
  async function assertChainAndAccount(expectedChain: number) {
    if (!provider || !account) throw new Error("Connect a wallet before minting.");
    const [chainHex, accounts] = await Promise.all([
      provider.request({ method: "eth_chainId" }) as Promise<string>,
      provider.request({ method: "eth_accounts" }) as Promise<string[]>,
    ]);
    if (parseInt(chainHex, 16) !== expectedChain) {
      throw new Error("Your wallet is not on Base mainnet (chain 8453). Nothing was sent.");
    }
    if (!Array.isArray(accounts) || !accounts.some((a) => a.toLowerCase() === account.toLowerCase())) {
      throw new Error("The wallet account changed. Reconnect the account shown above — nothing was sent.");
    }
  }

  /** Poll for a receipt; polling errors mean submitted-but-unknown,
   *  never "mint failed". Returns null on timeout/error exhaustion. */
  async function pollReceipt(hash: string) {
    for (let attempt = 0; attempt < 40; attempt++) {
      try {
        const receipt = await baseReceipt(hash);
        if (receipt) return receipt;
      } catch {
        // Keep polling: the transaction was submitted, its state is unknown.
      }
      await new Promise((resolve) => window.setTimeout(resolve, 2500));
    }
    return null;
  }

  /** Scan existing tokenURIs (bounded) + this device's minted record.
   *  Token 0 is included (0-based collections); a definitive revert at
   *  either endpoint is absent, only RPC failures make the scan partial. */
  async function scanDuplicateUri(target: string): Promise<{ found: string | null; partial: boolean }> {
    if (uriAlreadyMinted(target, loadMintedUris(contract))) return { found: "recorded on this device", partial: false };
    const read = getBaseProvider();
    const nft = new Contract(contract, ["function tokenURI(uint256 tokenId) view returns(string)"], read);
    if (minted === null) return { found: null, partial: true };
    const total = minted;
    const cap = Math.min(total, 1000);
    let failures = 0;
    for (let start = 0; start <= cap; start += 25) {
      const ids = Array.from({ length: Math.min(25, cap - start + 1) }, (_, i) => start + i);
      const rows = await Promise.all(ids.map(async (id) => {
        try { return { id, uri: String(await nft.tokenURI(id)) }; }
        catch (cause) {
          if (classifyProbeFailure(cause) === "rpc-error") failures++;
          return { id, uri: "" };
        }
      }));
      const hit = rows.find((row) => row.uri.trim() === target.trim());
      if (hit) return { found: "#" + hit.id, partial: false };
    }
    return { found: null, partial: total > cap || failures > 0 };
  }

  /** Partial duplicate scan: minting needs an explicit acknowledgement
   *  for this exact collection + URI, never silent proceed. */
  function partialDupBlocked(target: string): boolean {
    return partialDupAck !== contract.toLowerCase() + "\n" + target.trim();
  }

  // Live duplicate warning as the URI is entered.
  useEffect(() => {
    const target = uri.trim();
    if (!target || !contract || minted === null) return;
    const key = contract.toLowerCase() + "\n" + target;
    let live = true;
    const timer = window.setTimeout(() => {
      setDupCheck({ key, state: "checking", tokenId: "" });
      void scanDuplicateUri(target).then((result) => {
        if (!live) return;
        setDupCheck({ key, state: result.found ? "found" : result.partial ? "partial" : "clear", tokenId: result.found ?? "" });
      }).catch(() => { if (live) setDupCheck({ key, state: "partial", tokenId: "" }); });
    }, 600);
    return () => { live = false; window.clearTimeout(timer); };
    // scanDuplicateUri reads current contract/minted captured by key inputs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uri, contract, minted]);

  async function mint() {
    if (busyRef.current) return;
    if (!provider || !account) { setStatus("Connect a wallet before minting."); return; }
    if (!contract || !config) { setStatus("No collection is configured yet. Launch one first."); return; }
    if (!contractInterface) { setStatus(artifactError || "The collection contract is still loading."); return; }
    if (!priceLoaded) { setStatus("Mint details are still loading from Base."); return; }
    const target = uri.trim();
    if (!target) {
      setStatus("Add the metadata URI for this piece first.");
      return;
    }
    if (!isResolvableIpfs(uri.trim())) {
      setStatus("Metadata must be an ipfs:// address with a real content ID — hosted metadata URLs are not accepted. Upload the artwork above (it pins to IPFS) or paste an ipfs:// URI.");
      return;
    }
    if (soldOut) { setStatus("This collection is sold out — paid minting is disabled."); return; }
    if (feeBlock) { setStatus(feeBlock); return; }
    if (registryBlocksMint) {
      setStatus("This collection is not active in the PLUCO registry, so PLUCO will not take a paid mint for it. The collection owner can register or relist it in Creator Studio.");
      return;
    }
    if (registryForContract?.state === "unknown" && unknownRegistryAck !== contract.toLowerCase()) {
      setStatus("Registry status for " + contract + " could not be read, so it is unknown — not assumed active. Tick the acknowledgement below only if you accept minting without registry confirmation.");
      return;
    }
    const duplicate = pendingMints.find((row) => row.uri === target && row.contract.toLowerCase() === contract.toLowerCase());
    if (duplicate && duplicate.account.toLowerCase() === account.toLowerCase()) {
      setStatus("A mint of this exact metadata URI is already pending (" + duplicate.hash.slice(0, 10) + "…). Wait for it to confirm or fail before minting the same URI again — minting twice would create a duplicate piece.");
      return;
    }
    if (duplicate) {
      setStatus("Warning: another wallet (" + short(duplicate.account) + ") has a pending mint of this exact metadata URI (" + duplicate.hash.slice(0, 10) + "…). Minting it here too could create a duplicate piece.");
      return;
    }
    if (caps && !caps.paidMint) {
      setStatus("This is a " + caps.label + " — it has no public paid mint, so the paid mint button does not apply. The collection owner creates pieces with the owner mint below.");
      return;
    }
    if (isCollectionOwner && !ownerPaidConfirmed) {
      setStatus("You own this collection: a paid mint charges your own wallet the mint price plus gas. Use the creator reserve mint below instead, or tick the confirmation to pay anyway.");
      return;
    }
    busyRef.current = true;
    setBusy(true);
    setStatus("Checking for a duplicate tokenURI in this collection…");
    try {
      const dup = await scanDuplicateUri(target);
      if (dup.found) {
        setStatus("This exact metadata URI is already minted in this collection (" + dup.found + "). Minting it again would duplicate the piece — nothing was sent. Upload different artwork/metadata for a new piece.");
        return;
      }
      if (dup.partial && partialDupBlocked(target)) {
        setDupCheck({ key: contract.toLowerCase() + "\n" + target, state: "partial", tokenId: "" });
        setStatus("Duplicate scan was partial (large collection or unreadable tokens), so a duplicate beyond the scan cannot be ruled out. Minting is blocked until you tick the partial-scan acknowledgement above — nothing was sent.");
        return;
      }
      await verifyPublicTokenMetadata(target);
      setStatus("Metadata and artwork are publicly reachable. Confirm the transaction in your wallet…");
      await switchChain(config.chainId);
      const currentPrice = BigInt(await baseCall(contract, encodeRead(contractInterface, "mintPrice")));
      if (currentPrice !== priceWei) {
        setSnapshot((previous) => previous?.context === readContext && previous.data
          ? { ...previous, data: { ...previous.data, priceWei: currentPrice } }
          : previous);
        setStatus("The mint price changed. Review the updated price before trying again.");
        return;
      }
      // Fresh fee-split read: if the split changed since it was shown,
      // stop and let the buyer review the new disclosure.
      const [feeProbe, treasuryProbe] = await Promise.all([
        probeCall(() => baseCall(contract, FEE_INTERFACE.encodeFunctionData("feeBps"))),
        probeCall(() => baseCall(contract, FEE_INTERFACE.encodeFunctionData("treasury"))),
      ]);
      if (feeProbe.status === "rpc-error" || treasuryProbe.status === "rpc-error") {
        setStatus("The mint fee split could not be re-read from Base, so it is unknown — not assumed unchanged. Nothing was sent; retry in a moment.");
        return;
      }
      const freshFee = feeProbe.status === "ok" ? BigInt(feeProbe.value) : null;
      const freshTreasury = treasuryProbe.status === "ok" ? "0x" + String(treasuryProbe.value).slice(-40) : null;
      const freshFeeBlock = mintFeeBlockReason(freshFee, freshTreasury);
      if (freshFeeBlock) { setStatus(freshFeeBlock); return; }
      if (freshFee !== (current?.data?.feeBps ?? null) || (freshTreasury ?? "").toLowerCase() !== (current?.data?.treasury ?? "").toLowerCase()) {
        setRefresh((value) => value + 1);
        setStatus("The mint fee split changed since it was shown. Review the updated fee disclosure below before trying again — nothing was sent.");
        return;
      }
      const balanceWei = await getBaseProvider().getBalance(account);
      if (balanceWei < currentPrice) {
        setStatus("Insufficient balance: this mint costs " + formatEthExact(currentPrice) + " ETH plus Base gas, and your wallet holds " + formatEthExact(balanceWei) + " ETH on Base. Nothing was sent.");
        return;
      }
      const transaction = { from: account, to: contract, data: contractInterface.encodeFunctionData("mint", [target]), value: "0x" + currentPrice.toString(16) };
      await staticCallOrThrow("Mint", () =>
        baseCall(contract, transaction.data, account, currentPrice));
      await assertChainAndAccount(config.chainId);
      const hash = (await provider.request({
        method: "eth_sendTransaction",
        params: [transaction],
      })) as string;
      setTxHash(hash);
      trackWalletActivity(account, "mint", "Mint piece on Base", hash);
      const pendingRecord = { hash, contract, uri: target, account, kind: "mint" as const };
      upsertPendingMint(pendingRecord);
      setStatus("Transaction submitted. Waiting for confirmation…");
      const receipt = await pollReceipt(hash);
      if (!receipt) {
        setStatus("Transaction submitted but its state is unknown (still pending, or receipt polling failed). It is saved on this device and this metadata URI is blocked from a duplicate mint until the transaction confirms or fails. Verify " + hash + " on BaseScan before retrying.");
        return;
      }
      let tokenId: string;
      try {
        tokenId = await verifyMintReceipt({
          receipt,
          contractInterface,
          contract,
          recipient: account,
          metadataUri: target,
          provider: baseRpcAdapter,
        });
      } catch (verifyError) {
        // Receipt arrived but verification failed: keep the record so the
        // URI stays blocked until the mint is verified or proven failed.
        setStatus("The mint transaction was submitted (" + hash.slice(0, 10) + "…) but could not be verified yet: " + (verifyError instanceof Error ? verifyError.message : "verification failed") + " The pending record is kept and this URI stays blocked from a duplicate mint.");
        setRefresh((value) => value + 1);
        return;
      }
      removePendingMint(pendingRecord);
      recordMintedUri(contract, target);
      setUri("");
      setUploaderNonce((v) => v + 1);
      setOwnerPaidConfirmed(false);
      setLastCreated({ tokenId, kind: "mint" as const });
      setStatus("Mint confirmed on Base. Token #" + tokenId + " is owned by your connected wallet. Opening your piece…");
      router.push("/items/" + encodeURIComponent(contract.toLowerCase() + ":" + tokenId) + "/");
      setRefresh((value) => value + 1);
    } catch (e) {
      setStatus(classifyTxError(e).kind === "rejected" ? "Request rejected in the wallet. Nothing was sent." : e instanceof Error ? e.message : "Mint failed.");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function reserveMint() {
    if (busyRef.current) return;
    if (!provider || !account) { setStatus("Connect the collection owner wallet before creating a piece."); return; }
    if (!contract || !contractInterface) { setStatus(artifactError || "The collection contract is still loading."); return; }
    if (!uri.trim()) { setStatus("Add the metadata URI for this piece first."); return; }
    if (!isResolvableIpfs(uri.trim())) { setStatus("Metadata must be an ipfs:// address with a real content ID — hosted metadata URLs are not accepted. Upload the artwork above (it pins to IPFS) or paste an ipfs:// URI."); return; }
    if (!isCollectionOwner) { setStatus("Only the collection owner wallet can use the creator reserve mint."); return; }
    if (soldOut) { setStatus("This collection is sold out."); return; }
    const duplicate = pendingMints.find((row) => row.uri === uri.trim() && row.contract.toLowerCase() === contract.toLowerCase());
    if (duplicate) {
      setStatus(duplicate.account.toLowerCase() === account.toLowerCase()
        ? "A mint of this exact metadata URI is already pending (" + duplicate.hash.slice(0, 10) + "…). Wait for it to confirm or fail before creating the same piece again."
        : "Warning: another wallet (" + short(duplicate.account) + ") has a pending mint of this exact metadata URI. Creating it here too could duplicate the piece.");
      return;
    }
    busyRef.current = true;
    setBusy(true);
    setStatus("Checking for a duplicate tokenURI in this collection…");
    try {
      const dup = await scanDuplicateUri(uri.trim());
      if (dup.found) {
        setStatus("This exact metadata URI is already minted in this collection (" + dup.found + "). Creating it again would duplicate the piece — nothing was sent.");
        return;
      }
      if (dup.partial && partialDupBlocked(uri.trim())) {
        setDupCheck({ key: contract.toLowerCase() + "\n" + uri.trim(), state: "partial", tokenId: "" });
        setStatus("Duplicate scan was partial (large collection or unreadable tokens), so a duplicate beyond the scan cannot be ruled out. Creating is blocked until you tick the partial-scan acknowledgement above — nothing was sent.");
        return;
      }
      await verifyPublicTokenMetadata(uri.trim());
      setStatus("Metadata and artwork are publicly reachable. Confirm the creator mint in your wallet…");
      await switchChain(config?.chainId ?? 8453);
      const balanceWei = await getBaseProvider().getBalance(account);
      if (balanceWei <= BigInt(0)) {
        setStatus("Insufficient ETH for Base gas: this wallet holds 0 ETH on Base, so it cannot pay gas for the creator mint. Nothing was sent.");
        return;
      }
      const transaction = { from: account, to: contract, data: caps?.ownerOnlyMint
        ? PROBE_INTERFACE.encodeFunctionData("mint", [uri.trim()])
        : contractInterface.encodeFunctionData("ownerMint", [account, uri.trim()]) };
      await staticCallOrThrow("Creator mint", () =>
        baseCall(contract, transaction.data, account));
      await assertChainAndAccount(config?.chainId ?? 8453);
      const hash = String(await provider.request({ method: "eth_sendTransaction", params: [transaction] }));
      setTxHash(hash);
      trackWalletActivity(account, "mint", "Creator reserve mint on Base", hash);
      const pendingRecord = { hash, contract, uri: uri.trim(), account, kind: "reserve" as const };
      upsertPendingMint(pendingRecord);
      setStatus("Creator mint submitted. Waiting for confirmation…");
      const receipt = await pollReceipt(hash);
      if (!receipt) {
        setStatus("Creator mint submitted but its state is unknown (still pending, or receipt polling failed). It is saved on this device and this metadata URI is blocked from a duplicate mint until it confirms or fails. Verify " + hash + " on BaseScan before retrying.");
        return;
      }
      let tokenId: string;
      try {
        tokenId = await verifyMintReceipt({
        receipt,
        contractInterface,
        contract,
        recipient: account,
          metadataUri: uri.trim(),
          provider: baseRpcAdapter,
        });
      } catch (verifyError) {
        setStatus("The creator mint was submitted (" + hash.slice(0, 10) + "…) but could not be verified yet: " + (verifyError instanceof Error ? verifyError.message : "verification failed") + " The pending record is kept and this URI stays blocked from a duplicate mint.");
        setRefresh((value) => value + 1);
        return;
      }
      removePendingMint(pendingRecord);
      recordMintedUri(contract, uri.trim());
      setUri("");
      setUploaderNonce((v) => v + 1);
      setLastCreated({ tokenId, kind: "reserve" as const });
      setStatus("Piece #" + tokenId + " created and verified on Base. Opening your piece…");
      router.push("/items/" + encodeURIComponent(contract.toLowerCase() + ":" + tokenId) + "/");
      setRefresh((value) => value + 1);
    } catch (e) {
      setStatus(classifyTxError(e).kind === "rejected" ? "Request rejected in the wallet. Nothing was sent." : e instanceof Error ? e.message : "Creator mint failed.");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }


  return (
    <main>
      <PageHero
        eyebrow="PLUCO"
        title="One-of-one digital art, on-chain."
        body="Every piece is a single ERC-721 token minted with its own metadata, within the collection supply cap set at deploy. The collection exposes EIP-2981 royalty information; its owner can change the royalty setting, PLUCO marketplace resales credit it to the creator, and other resale venues decide whether to honour it."
      />

      <section className="wrap py-16">
        <div className="grid gap-px border border-line bg-paper/[.06] lg:grid-cols-[1.1fr_.9fr]">
          <div className="bg-surface p-8">
            <p className="eyebrow">The drop</p>
            <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-body">Minted</p>
                <p className="mt-1 text-2xl font-semibold">
                  {minted ?? "—"} / {supply ?? "—"}
                </p>
              </div>
              <div>
                <p className="text-body">Price</p>
                <p className="mt-1 text-2xl font-semibold">{caps?.ownerOnlyMint ? "No public price" : priceLoaded ? formatEth(priceWei) + " ETH" : "—"}</p>
                <p className="mt-1 text-xs text-faint">paid in {net ? net.currency : "ETH"}</p>
              </div>
              <div>
                <p className="text-body">Sale</p>
                <p className="mt-1 text-2xl font-semibold">{caps?.ownerOnlyMint ? "Owner-only" : open === null ? "—" : open ? "Open" : "Closed"}</p>
              </div>
              <div>
                <p className="text-body">Network</p>
                <p className="mt-1 text-2xl font-semibold">{net ? net.short : "—"}</p>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-body">Collection</p>
                <p className="mt-1 break-words text-[15px] font-semibold">{current?.data?.name || registryForContract?.name || (contract ? short(contract) : "—")}</p>
                <p className="mt-1 text-xs text-faint">
                  Owner {current?.data?.owner ? short(current.data.owner) : "—"}
                  {registryForContract?.artist ? " · registered by " + short(registryForContract.artist) : ""}
                </p>
              </div>
              <div>
                <p className="text-body">Per-wallet</p>
                <p className="mt-1 text-[15px] font-semibold">
                  {current?.data?.maxPerWallet == null
                    ? "—"
                    : supply !== null && current.data.maxPerWallet >= supply
                      ? "No limit beyond supply"
                      : (current.data.mintedByYou ?? "—") + " / " + current.data.maxPerWallet + " minted by you"}
                </p>
                <p className="mt-1 text-xs text-faint">
                  {registryForContract?.state === "active"
                    ? "Registry: active in PLUCO discovery"
                    : registryForContract?.state === "inactive"
                      ? "Registry: delisted (hidden from discovery)"
                      : registryForContract?.state === "unregistered"
                        ? "Registry: not registered on PLUCO"
                        : registryForContract?.state === "loading"
                          ? "Registry: checking…"
                          : "Registry: status unknown"}
                </p>
              </div>
            </div>
            <p className="mt-6 text-sm leading-6 text-body">
              Price and per-wallet limit are fixed in the contract, so nobody can change them mid-drop.
              {contract && net ? (
                <>
                  {" "}Contract{" "}
                  <a
                    className="link-underline text-paper"
                    href={net.explorer + "/address/" + contract}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {short(contract)}
                  </a>
                  .
                </>
              ) : null}
            </p>
          </div>

          <div className="bg-surface p-8">
            <label className="mb-4 block">
              <span className="text-xs text-body">Collection</span>
              <select
                value={contract}
                disabled={busy}
                onChange={(event) => setSelectedContract(event.target.value)}
                aria-label="Collection to create the item in"
                className="focus-ring mt-2 min-h-11 w-full rounded-lg border border-line bg-ink px-3 py-2.5 text-sm text-paper disabled:opacity-50"
              >
                {ownCollections.map((row) => (
                  <option key={row.address} value={row.address}>{row.name} ({short(row.address)})</option>
                ))}
                {contract && !ownCollections.some((row) => row.address.toLowerCase() === contract.toLowerCase()) ? (
                  <option value={contract}>{current?.data?.name || registryForContract?.name || "Selected collection"} ({short(contract)})</option>
                ) : null}
                {!contract ? <option value="">No collection selected</option> : null}
              </select>
              <span className="mt-1.5 block text-[11px] leading-5 text-faint">
                {account
                  ? "Your registered collections, plus the selected one. Manage them in "
                  : "Connect a wallet to see your registered collections, or paste a collection address below. Manage collections in "}
                <Link href="/studio" className="link-underline inline-flex min-h-11 items-center text-body">Creator Studio</Link>.
              </span>
            </label>
            <div className="mb-5 flex gap-2">
              <input
                aria-invalid={/not a valid contract address/i.test(status) || undefined}
                aria-describedby={/not a valid contract address/i.test(status) ? "mint-status" : undefined}
                value={manualContract}
                disabled={busy}
                onChange={(event) => setManualContract(event.target.value)}
                placeholder="Or paste a collection contract address (0x…)"
                spellCheck={false}
                aria-label="Collection contract address"
                className="focus-ring min-w-0 flex-1 rounded-lg border border-line bg-ink px-3 py-2 font-mono text-xs text-paper disabled:opacity-50 min-h-11"
              />
              <button
                type="button"
                disabled={busy || !/^0x[0-9a-fA-F]{40}$/.test(manualContract.trim())}
                onClick={() => { setSelectedContract(manualContract.trim()); setManualContract(""); setStatus(""); }}
                className="btn-secondary shrink-0 disabled:opacity-40"
              >
                Use collection
              </button>
            </div>
            {pendingMints.map((record) => (
              <div key={pendingMintKey(record)} role="alert" className="mb-4 border border-line bg-ink/40 p-3 text-[12px] leading-5 text-gold">
                <p>
                  A mint transaction is still pending ({record.hash.slice(0, 10)}…) for metadata URI {record.uri}
                  {account && record.account.toLowerCase() !== account.toLowerCase() ? <> from another wallet (<span className="break-all font-mono">{record.account}</span>)</> : ""}.
                  Minting the same URI again is blocked until it confirms and verifies, or fails, so you cannot create a duplicate by accident.
                  {net ? <> <a className="link-underline inline-flex min-h-11 items-center text-body" href={net.explorer + "/tx/" + record.hash} target="_blank" rel="noreferrer">View transaction</a></> : null}
                </p>
                {forgetPendingKey === pendingMintKey(record) ? (
                  <p className="mt-2 text-body">
                    Forget this pending record only if you checked the transaction on BaseScan and it failed, or you accept that minting this URI again could duplicate a piece that actually minted.{" "}
                    <button type="button" className="link-underline inline-flex min-h-11 items-center text-paper"
                      onClick={() => { removePendingMint(record); setForgetPendingKey(""); setStatus("Pending mint record forgotten for " + record.uri + ". If that transaction actually minted, minting the same URI again would duplicate the piece."); }}>
                      Confirm forget
                    </button>{" "}
                    <button type="button" className="link-underline inline-flex min-h-11 items-center text-paper"
                      onClick={() => setForgetPendingKey("")}>
                      Keep record
                    </button>
                  </p>
                ) : (
                  <button type="button" className="link-underline mt-1 inline-flex min-h-11 items-center text-body"
                    onClick={() => setForgetPendingKey(pendingMintKey(record))}>
                    Forget this pending record
                  </button>
                )}
              </div>
            ))}
            {!contract ? (
              <>
                <p className="text-sm leading-6 text-body">
                  No collection is configured yet. Deploy one from the launch page — it takes one wallet signature and the
                  mint page picks it up automatically.
                </p>
                <Link
                  href="/launch"
                  className="focus-ring mt-5 inline-flex min-h-11 items-center rounded-full bg-paper px-6 py-3 text-sm font-semibold text-ink"
                >
                  <Plus size={14} className="mr-1.5" aria-hidden="true" /> Launch a collection
                </Link>
              </>
            ) : !account ? (
              <div>
                <p className="mb-4 text-sm text-body">Choose how you want to connect.</p>
                <WalletButtons />
              </div>
            ) : !onBase ? (
              <button
                type="button"
                onClick={() => void switchToBase().catch(() => setStatus("Your wallet did not switch to Base. Approve the network switch in your wallet, then try again."))}
                className="focus-ring flex w-full items-center justify-center gap-2 rounded-full bg-paper px-6 py-4 text-sm font-semibold text-ink"
              >
                <TriangleAlert size={15} aria-hidden="true" /> Switch to Base
              </button>
            ) : (
              <>
                {soldOut ? (
                  <p role="alert" className="mb-4 border border-line bg-ink/40 p-3 text-[12px] leading-5 text-body">
                    This collection is sold out ({minted} / {supply} minted), so minting is disabled.
                    Pieces already minted may be listed by their owners in the <Link href="/marketplace" className="link-underline inline-flex min-h-11 items-center text-paper">PLUCO marketplace</Link>.
                  </p>
                ) : null}
                {registryBlocksMint ? (
                  <p role="alert" className="mb-4 border border-line bg-ink/40 p-3 text-[12px] leading-5 text-gold">
                    {registryForContract?.state === "inactive"
                      ? "This collection is delisted in the PLUCO registry (hidden from discovery), so paid minting through PLUCO is disabled until the owner relists it in Creator Studio."
                      : "This collection is not registered in the PLUCO registry, so paid minting through PLUCO is disabled until its owner registers it in Creator Studio."}
                  </p>
                ) : registryForContract?.state === "unknown" ? (
                  <label className="mb-4 flex min-h-11 items-start gap-2 border border-line bg-ink/40 p-3 text-[12px] leading-5 text-gold">
                    <input type="checkbox" disabled={busy} className="mt-1"
                      checked={unknownRegistryAck === contract.toLowerCase()}
                      onChange={(event) => setUnknownRegistryAck(event.target.checked ? contract.toLowerCase() : "")} />
                    <span>Registry status for <span className="break-all font-mono">{contract}</span> could not be read from Base; it is unknown, not assumed active. I accept minting without registry confirmation.</span>
                  </label>
                ) : null}
                {priceLoaded && caps?.paidMint ? (
                  <p className="mb-4 border border-line bg-ink/40 p-3 text-[12px] leading-5 text-body">
                    {feeBlock ? (
                      <span role="alert" className="text-gold">{feeBlock}</span>
                    ) : current?.data?.feeBps !== null && current?.data?.feeBps !== undefined && current?.data?.treasury ? (
                      <>Mint fee split: you pay exactly {formatEthExact(priceWei)} ETH plus gas. {(Number(current.data.feeBps) / 100)}% ({formatEthExact((priceWei * current.data.feeBps) / BigInt(10_000))} ETH) goes to the treasury <span className="break-all font-mono">{current.data.treasury}</span>; the remaining {formatEthExact(priceWei - (priceWei * current.data.feeBps) / BigInt(10_000))} ETH stays in the collection contract for its owner.</>
                    ) : (
                      <>You pay exactly {formatEthExact(priceWei)} ETH plus gas. The collection&apos;s mint fee split could not be read from Base, so no split is assumed — check the contract before minting.</>
                    )}
                  </p>
                ) : null}
                {caps ? (
                  <p className="mb-4 border border-line bg-ink/40 p-3 text-[12px] leading-5 text-body">
                    Collection type: {caps.label}.
                    {caps.ownerOnlyMint ? " There is no public sale or paid mint on this contract — only the owner creates pieces, and its royalty is fixed at deploy." : ""}
                    {caps.kind === "unknown" ? " Its interface could not be fully verified, so incompatible controls are hidden rather than left to revert." : ""}
                  </p>
                ) : null}
                {lastCreated ? (
                  <div role="status" className="mb-4 flex flex-wrap items-center justify-between gap-3 border border-line bg-ink/40 p-3 text-[12px] leading-5 text-body">
                    <span>Piece #{lastCreated.tokenId} created. The uploader was reset so the same artwork cannot be minted twice by accident.</span>
                    <button type="button" onClick={() => { setLastCreated(null); setStatus(""); }}
                      className="inline-flex min-h-11 items-center rounded-full border border-line-strong px-3.5 text-[11px] text-paper">
                      Create next piece
                    </button>
                  </div>
                ) : null}
                {uri.trim() && dupCheck?.key === contract.toLowerCase() + "\n" + uri.trim() ? (
                  dupCheck.state === "found" ? (
                    <p role="alert" className="mb-4 border border-line bg-ink/40 p-3 text-[12px] leading-5 text-gold">
                      This exact metadata URI is already minted in this collection ({dupCheck.tokenId}). Minting is blocked — upload different artwork/metadata for a new piece.
                    </p>
                  ) : dupCheck.state === "partial" ? (
                    <label className="mb-4 flex items-start gap-2 border border-line bg-ink/40 p-3 text-[12px] leading-5 text-gold">
                      <input type="checkbox" disabled={busy} className="mt-1"
                        checked={partialDupAck === dupCheck.key}
                        onChange={(event) => setPartialDupAck(event.target.checked ? dupCheck.key : "")} />
                      <span>No exact duplicate found in the scanned tokenURIs, but the scan was partial (large collection or unreadable tokens), so a duplicate beyond the scan cannot be ruled out. I accept minting anyway — minting stays blocked until this is ticked.</span>
                    </label>
                  ) : dupCheck.state === "checking" ? (
                    <p role="status" className="mb-4 text-[12px] text-faint">Checking this URI against existing pieces in the collection…</p>
                  ) : null
                ) : null}
                <ArtworkUploader key={uploaderNonce} disabled={busy} externalUrl={isAddress(contract) ? collectionPageUrl(contract) : undefined} onUploaded={(next) => setUri(next ?? "")} />
                <label className="mt-5 block">
                  <span className="text-xs text-body">Metadata JSON URI <span className="text-faint">(or paste an existing public URI)</span></span>
                  <input
                    id="mint-metadata-uri"
                    aria-invalid={/metadata uri/i.test(status) && /add|already minted|duplicate/i.test(status) ? true : undefined}
                    aria-describedby={/metadata uri/i.test(status) && /add|already minted|duplicate/i.test(status) ? "mint-status" : undefined}
                    value={uri}
                    disabled={busy}
                    onChange={(e) => setUri(e.target.value)}
                    placeholder="ipfs://… or https://…"
                    className="focus-ring mt-2 w-full rounded-lg border border-line bg-ink px-3 py-2 text-sm text-paper disabled:opacity-50 min-h-11"
                  />
                  <span className="mt-2 block text-xs leading-5 text-faint">This must link to a public ERC-721 metadata JSON document containing the piece name and image URL. It is not an image upload field.</span>
                </label>
                {isCollectionOwner && !soldOut && caps?.paidMint ? (
                  <label className="mt-4 flex min-h-11 items-start gap-2 border border-line bg-ink/40 p-3 text-[12px] leading-5 text-gold">
                    <input type="checkbox" checked={ownerPaidConfirmed} disabled={busy}
                      onChange={(event) => setOwnerPaidConfirmed(event.target.checked)} className="mt-1" />
                    <span>
                      You own this collection. A paid mint charges your own wallet {priceLoaded ? formatEth(priceWei) + " ETH" : "the mint price"} plus gas —
                      use “Create piece as collection owner” below for the free creator reserve instead. Tick only if you really want to pay.
                    </span>
                  </label>
                ) : null}
                {caps && !caps.paidMint ? null : (
                <button
                  type="button"
                  onClick={() => void mint()}
                  disabled={busy || !priceLoaded || open === false || !uri.trim() || soldOut || Boolean(feeBlock) || (dupCheck?.key === contract.toLowerCase() + "\n" + uri.trim() && (dupCheck.state === "found" || (dupCheck.state === "partial" && partialDupAck !== dupCheck.key))) || registryBlocksMint || (registryForContract?.state === "unknown" && unknownRegistryAck !== contract.toLowerCase()) || pendingBlocksUri || (isCollectionOwner && !ownerPaidConfirmed)}
                  className="focus-ring mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-paper px-6 py-4 text-sm font-semibold text-ink disabled:opacity-50"
                >
                  {busy || !priceLoaded
                    ? <Loader2 size={15} className="animate-spin" aria-hidden="true" />
                    : <Sparkles size={15} aria-hidden="true" />}
                  {busy
                    ? "Waiting for wallet…"
                    : soldOut
                      ? "Sold out"
                      : registryBlocksMint
                        ? "Not active in PLUCO registry"
                        : pendingBlocksUri
                          ? "Mint already pending for this URI"
                          : open === false
                            ? "Sale not open yet"
                            : priceLoaded
                              ? "Mint for " + formatEthExact(priceWei) + " ETH"
                              : "Loading mint price…"}
                </button>
                )}
                {!uri.trim() && open !== false && !soldOut ? (
                  <p className="mt-2 text-xs leading-5 text-faint">Upload artwork or paste a metadata URI above to enable minting.</p>
                ) : null}
                {isCollectionOwner && !soldOut ? (
                  <button
                    type="button"
                    onClick={() => void reserveMint()}
                    disabled={busy || !uri.trim() || pendingBlocksUri || (dupCheck?.key === contract.toLowerCase() + "\n" + uri.trim() && (dupCheck.state === "found" || (dupCheck.state === "partial" && partialDupAck !== dupCheck.key)))}
                    className="focus-ring mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-line px-6 py-4 text-sm font-semibold text-paper disabled:opacity-50"
                  >
                    {busy
                      ? <Loader2 size={15} className="animate-spin" aria-hidden="true" />
                      : <Plus size={15} aria-hidden="true" />}
                    {busy ? "Waiting for wallet…" : caps?.ownerOnlyMint ? "Create piece (owner-only mint)" : "Create piece as collection owner"}
                  </button>
                ) : null}
                {isCollectionOwner ? <p className="mt-2 text-xs leading-5 text-faint">{caps?.ownerOnlyMint ? "Owner-only mint: this contract has no public sale, paid mint or reserve function — the owner mints each piece directly. Base gas applies." : "Creator reserve mint: no public mint price; Base network gas still applies. This requires the connected wallet to own this collection."}</p> : null}
              </>
            )}

            <p className="mt-4 text-xs leading-5 text-faint">
              Connected wallet: {account ? <span className="break-all font-mono">{account}</span> : "none"}.
            </p>
            {artifactError ? (
              <div className="mt-3">
                <p role="alert" className="text-sm leading-6 text-gold">{artifactError}</p>
                <button
                  type="button"
                  onClick={() => setArtifactNonce((value) => value + 1)}
                  className="btn-secondary mt-2"
                >
                  <RefreshCw size={13} aria-hidden="true" /> Retry loading contract
                </button>
              </div>
            ) : null}
            {ownCollectionsError ? <p role="status" className="mt-3 text-[12px] leading-5 text-faint">{ownCollectionsError}</p> : null}
            {account && error ? <p role="alert" className="mt-3 text-sm leading-6 text-body">{error}</p> : null}
            {current?.error ? <div className="mt-3 text-sm leading-6 text-body">
              <p role="alert">{current.error}</p>
              <button type="button" onClick={() => setRefresh((value) => value + 1)} className="focus-ring mt-2 inline-flex min-h-11 items-center gap-1.5 underline"><RefreshCw size={12} aria-hidden="true" /> Retry loading mint details</button>
            </div> : null}
            {status ? <p id="mint-status" role={/add the|not a valid|sold out|not active|already|duplicate|failed|rejected|unknown|could not|only the|connect|no collection|still loading|changed|warning/i.test(status) ? "alert" : "status"} className="mt-4 text-sm leading-6 text-paper">{status}</p> : null}
            {txHash && net ? (
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-3 text-[13px]">
                <a className="link-underline inline-flex min-h-11 items-center text-body hover:text-paper" href={net.explorer + "/tx/" + txHash} target="_blank" rel="noreferrer">
                  <span className="inline-flex items-center gap-1">View transaction <ExternalLink size={12} aria-hidden="true" /></span>
                </a>
                <Link className="link-underline inline-flex min-h-11 items-center text-body hover:text-paper" href={"/collections/" + contract + "/"}>
                  View collection on PLUCO
                </Link>
              </div>
            ) : null}
            {txHash ? (
              <p className="mt-2 text-[11px] leading-5 text-faint">
                The piece exists onchain once the transaction confirms; PLUCO reads ownership and listings directly from Base.
              </p>
            ) : null}
          </div>
        </div>
      </section>
    </main>
  );
}
