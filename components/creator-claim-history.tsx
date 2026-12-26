"use client";

import { useEffect, useState } from "react";
import { BrowserProvider, Contract, Interface, JsonRpcProvider, keccak256, toUtf8Bytes } from "ethers";
import { useWallet } from "@/components/wallet-provider";
import { loadChainConfig, BASE_MAINNET } from "@/lib/chain-config";
import { BASE_RPC_URL } from "@/lib/rpc";

const ABI = [
  "event CreatorClaimed(bytes32 indexed claimId,address indexed collection,uint256 indexed tokenId,address creator,bytes32 statementHash,bytes32 contentHash,uint64 validUntil,uint256 nonce,string evidenceURI)",
  "event CreatorClaimReported(bytes32 indexed claimId,address indexed reporter,bytes32 reasonHash,string evidenceURI,uint64 reportedAt)",
  "function getClaim(address collection,uint256 tokenId,address creator) view returns ((address collection,uint256 tokenId,address creator,bytes32 statementHash,bytes32 contentHash,string evidenceURI,uint64 createdAt,uint64 validUntil,bool revoked,bool superseded))",
  "function getClaimById(bytes32 id) view returns ((address collection,uint256 tokenId,address creator,bytes32 statementHash,bytes32 contentHash,string evidenceURI,uint64 createdAt,uint64 validUntil,bool revoked,bool superseded))",
  "function isActive(address collection,uint256 tokenId,address creator) view returns (bool)",
  "function isClaimActive(bytes32 id) view returns (bool)",
  "function hasReported(bytes32 claimId,address reporter) view returns (bool)",
  "function reportClaim(bytes32 id,bytes32 reasonHash,string evidenceURI)",
];

const events = new Interface(ABI);
const CLAIM_TOPIC = events.getEvent("CreatorClaimed")!.topicHash;
const REPORT_TOPIC = events.getEvent("CreatorClaimReported")!.topicHash;
const WINDOW = 2000;

type ClaimRow = {
  id: string;
  collection: string;
  tokenId: string;
  creator: string;
  statementHash: string;
  contentHash: string;
  evidenceURI: string;
  createdAt: number;
  validUntil: string;
  active: boolean | null;
  revoked: boolean | null;
  superseded: boolean | null;
  blockNumber: number;
};

type ReportRow = {
  id: string;
  claimId: string;
  reporter: string;
  reasonHash: string;
  evidenceURI: string;
  reportedAt: number;
  blockNumber: number;
  claimCollection?: string;
  claimTokenId?: string;
  claimCreator?: string;
  claimEvidenceURI?: string;
};

type WindowResult = { claims: ClaimRow[]; reports: ReportRow[] };

function externalURI(uri: string): string {
  if (uri.startsWith("ipfs://")) return "https://ipfs.io/ipfs/" + uri.slice(7);
  if (uri.startsWith("ar://")) return "https://arweave.net/" + uri.slice(5);
  return uri;
}

async function verifyReportEvidence(uri: string, reason: string): Promise<void> {
  const response = await fetch(externalURI(uri), { cache: "no-store" });
  if (!response.ok) throw new Error("The public report document could not be fetched. Check its URI and CORS access.");
  const declaredLength = Number(response.headers.get("content-length") || "0");
  if (declaredLength > 1_000_000) throw new Error("Report document exceeds the 1 MB verification limit.");
  const body = await response.text();
  if (body.length > 1_000_000) throw new Error("Report document exceeds the 1 MB verification limit.");
  let documentReason = body;
  try {
    const parsed = JSON.parse(body) as Record<string, unknown>;
    if (typeof parsed.reason === "string") documentReason = parsed.reason;
  } catch {
    // Plain-text report documents use their complete text as the reason.
  }
  if (keccak256(toUtf8Bytes(documentReason.trim())) !== keccak256(toUtf8Bytes(reason.trim()))) {
    throw new Error("The public report document does not contain the exact report reason you entered.");
  }
}

async function readWindow(address: string, fromBlock: number, toBlock: number): Promise<WindowResult> {
    const provider = new JsonRpcProvider(BASE_RPC_URL, BASE_MAINNET);
    const contract = new Contract(address, ABI, provider);
  const logs = await provider.getLogs({
    address,
    fromBlock,
    toBlock,
    topics: [[CLAIM_TOPIC, REPORT_TOPIC]],
  });
  logs.sort((a, b) => a.blockNumber - b.blockNumber || a.index - b.index);

  const claimEvents = new Map<string, Omit<ClaimRow, "createdAt" | "validUntil" | "active" | "revoked" | "superseded"> & { blockNumber: number }>();
  const reports: ReportRow[] = [];
  const blockTimes = new Map<number, number>();

  for (const log of logs) {
    const parsed = events.parseLog({ topics: [...log.topics], data: log.data });
    if (!parsed) continue;
    if (parsed.name === "CreatorClaimed") {
      const id = String(parsed.args[0]);
      claimEvents.set(id, {
        id,
        collection: String(parsed.args[1]),
        tokenId: BigInt(parsed.args[2]).toString(),
        creator: String(parsed.args[3]),
        statementHash: String(parsed.args[4]),
        contentHash: String(parsed.args[5]),
        evidenceURI: String(parsed.args[8]),
        blockNumber: log.blockNumber,
      });
    } else if (parsed.name === "CreatorClaimReported") {
      reports.push({
        id: log.transactionHash + ":" + log.index,
        claimId: String(parsed.args[0]),
        reporter: String(parsed.args[1]),
        reasonHash: String(parsed.args[2]),
        evidenceURI: String(parsed.args[3]),
        reportedAt: Number(parsed.args[4]),
        blockNumber: log.blockNumber,
      });
    }
  }

  const enrichedReports = await Promise.all(reports.map(async (report): Promise<ReportRow> => {
    try {
      const claim = await contract.getClaimById(report.claimId);
      if (BigInt(claim.createdAt ?? claim[6]) === BigInt(0)) return report;
      return {
        ...report,
        claimCollection: String(claim.collection ?? claim[0]),
        claimTokenId: BigInt(claim.tokenId ?? claim[1]).toString(),
        claimCreator: String(claim.creator ?? claim[2]),
        claimEvidenceURI: String(claim.evidenceURI ?? claim[5]),
      };
    } catch {
      return report;
    }
  }));

  const claims = await Promise.all([...claimEvents.values()].map(async (event): Promise<ClaimRow> => {
    let createdAt = 0;
    try {
      if (!blockTimes.has(event.blockNumber)) {
        const block = await provider.getBlock(event.blockNumber);
        blockTimes.set(event.blockNumber, block?.timestamp ?? 0);
      }
      createdAt = blockTimes.get(event.blockNumber) ?? 0;
      const stored = await contract.getClaimById(event.id);
      const active = Boolean(await contract.isClaimActive(event.id));
      return {
        ...event,
        evidenceURI: String(stored.evidenceURI ?? stored[5]),
        validUntil: BigInt(stored.validUntil ?? stored[7]).toString(),
        createdAt: Number(stored.createdAt ?? stored[6]) || createdAt,
        active,
        revoked: Boolean(stored.revoked ?? stored[8]),
        superseded: Boolean(stored.superseded ?? stored[9]),
      };
    } catch {
      return { ...event, createdAt, validUntil: "0", active: null, revoked: null, superseded: null };
    }
  }));

  claims.sort((a, b) => b.blockNumber - a.blockNumber);
  reports.sort((a, b) => b.blockNumber - a.blockNumber);
  return { claims, reports: enrichedReports };
}

function ReportForm({ claimId, contractAddress, onSubmitted }: {
  claimId: string;
  contractAddress: string;
  onSubmitted: () => void;
}) {
  const { account, provider, chainId, switchChain } = useWallet();
  const [reason, setReason] = useState("");
  const [evidenceURI, setEvidenceURI] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit() {
    setMessage("");
    if (!account || !provider) { setMessage("Connect a wallet to submit a public report."); return; }
    if (reason.trim().length < 12) { setMessage("Describe the concern in at least 12 characters."); return; }
    if (!/^(https:\/\/|ipfs:\/\/|ar:\/\/)[^\s]{1,504}$/.test(evidenceURI)) {
      setMessage("Provide a public HTTPS, IPFS or Arweave report document URI.");
      return;
    }
    setBusy(true);
    try {
      setMessage("Verifying public report evidence…");
      await verifyReportEvidence(evidenceURI, reason);
      if (chainId !== BASE_MAINNET) await switchChain(BASE_MAINNET);
      const wallet = new BrowserProvider(provider as never);
      const signer = await wallet.getSigner();
      const contract = new Contract(contractAddress, ABI, signer);
      if (await contract.hasReported(claimId, account)) {
        setMessage("This wallet has already submitted a report for this claim.");
        return;
      }
      const reasonHash = keccak256(toUtf8Bytes(reason.trim()));
      const tx = await contract.reportClaim(claimId, reasonHash, evidenceURI);
      const receipt = await tx.wait();
      if (!receipt || receipt.status !== 1) throw new Error("The report transaction was not confirmed.");
      setMessage("Public report recorded on Base. It is an allegation, not a reviewed finding.");
      setReason("");
      setEvidenceURI("");
      onSubmitted();
    } catch (error) {
      const code = (error as { code?: number } | null)?.code;
      setMessage(code === 4001 ? "Wallet request rejected." : error instanceof Error ? error.message : "Report submission failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <details className="mt-5 border-t border-line pt-4">
      <summary className="cursor-pointer text-xs text-body">Report a concern</summary>
      <div className="mt-4 grid gap-3">
        <label className="grid gap-2 text-xs">
          <span>Report reason (only its hash is stored onchain)</span>
          <textarea value={reason} onChange={(event) => setReason(event.target.value)} rows={3} maxLength={2000} className="border border-line bg-[#0b0b0b] px-3 py-2 text-sm outline-none" placeholder="Describe the concern. Put the same text in the public report document." />
        </label>
        <label className="grid gap-2 text-xs">
          <span>Public report document URI</span>
          <span className="text-[11px] leading-5 text-faint">The document must contain the exact reason text in a JSON reason field or as plain text. PLUCO checks it before submitting the report.</span>
          <input value={evidenceURI} onChange={(event) => setEvidenceURI(event.target.value)} maxLength={512} placeholder="https://… or ipfs://…" className="border border-line bg-[#0b0b0b] px-3 py-2 font-mono text-xs outline-none" />
        </label>
        <p className="text-[11px] leading-5 text-faint">Submitting writes a permanent public transaction and costs Base network gas. Reports do not deactivate claims and are not reviewed or adjudicated by this contract.</p>
        <button type="button" disabled={busy} onClick={() => void submit()} className="w-fit border border-line px-4 py-2 text-xs disabled:opacity-50">{busy ? "Submitting…" : "Submit public report"}</button>
        {message ? <p role="status" className="text-xs text-body">{message}</p> : null}
      </div>
    </details>
  );
}

export function CreatorClaimHistory() {
  const [configuration, setConfiguration] = useState<{ address?: string; startBlock?: number } | null>(null);
  const [configReady, setConfigReady] = useState(false);
  const [claims, setClaims] = useState<ClaimRow[]>([]);
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [range, setRange] = useState<{ from: number; to: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [olderLoading, setOlderLoading] = useState(false);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let live = true;
    void loadChainConfig().then((config) => {
      if (!live) return;
      setConfiguration({ address: config.creatorAttestation, startBlock: config.creatorAttestationDeploymentBlock });
      setConfigReady(true);
    }).catch((cause: unknown) => {
      if (!live) return;
      setError(cause instanceof Error ? cause.message : "Could not load chain configuration.");
      setConfigReady(true);
    });
    return () => { live = false; };
  }, []);

  useEffect(() => {
    if (!configuration?.address || configuration.startBlock === undefined) return;
    let live = true;
    void (async () => {
      try {
            const provider = new JsonRpcProvider(BASE_RPC_URL, BASE_MAINNET);
            const latest = await provider.getBlockNumber();
        const to = latest;
        const from = Math.max(configuration.startBlock!, latest - WINDOW + 1);
        setLoading(true);
        const result = await readWindow(configuration.address!, from, to);
        if (!live) return;
        setClaims(result.claims);
        setReports(result.reports);
        setRange({ from, to });
        setError("");
      } catch (cause) {
        if (live) setError(cause instanceof Error ? cause.message : "Could not read creator claims from Base.");
      } finally {
        if (live) setLoading(false);
      }
    })();
    return () => { live = false; };
  }, [configuration, refresh]);

  async function loadOlder() {
    if (!configuration?.address || configuration.startBlock === undefined || !range || range.from <= configuration.startBlock) return;
    setOlderLoading(true);
    setError("");
    try {
      const to = range.from - 1;
      const from = Math.max(configuration.startBlock, to - WINDOW + 1);
      const result = await readWindow(configuration.address, from, to);
      setClaims((current) => {
        const byId = new Map(current.map((claim) => [claim.id, claim]));
        for (const claim of result.claims) if (!byId.has(claim.id)) byId.set(claim.id, claim);
        return [...byId.values()].sort((a, b) => b.blockNumber - a.blockNumber);
      });
      setReports((current) => [...current, ...result.reports]);
      setRange({ from, to: range.to });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load older creator claims.");
    } finally {
      setOlderLoading(false);
    }
  }

  if (!configReady) return <p className="text-sm text-faint">Loading creator-claim configuration…</p>;
  if (!configuration?.address || configuration.startBlock === undefined) {
    return <p className="border border-line bg-surface p-5 text-sm leading-6 text-body">Public claim history is unavailable because the attestation contract has not been deployed and its verified deployment block has not been configured. No sample claims are displayed.</p>;
  }

  return (
    <section className="mt-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
        <div>
          <p className="eyebrow">Onchain record</p>
          <h2 className="mt-2 text-2xl font-semibold">Creator claims and reports</h2>
          <p className="mt-2 text-xs text-faint">Base mainnet · blocks {range ? range.from.toLocaleString() + "–" + range.to.toLocaleString() : "—"}</p>
        </div>
        <button type="button" onClick={() => setRefresh((value) => value + 1)} className="border border-line px-3 py-2 text-xs">Refresh</button>
      </div>
      {error ? <p role="alert" className="mt-4 border border-line p-4 text-sm text-body">{error}</p> : null}
      {loading ? <p className="mt-5 text-sm text-faint">Reading verified Base logs…</p> : null}
      {!loading && claims.length === 0 && reports.length === 0 ? <p className="mt-5 text-sm text-faint">No creator claims or reports were found in this block range.</p> : null}
      <div className="mt-5 grid gap-4">
        {claims.map((claim) => (
          <article key={claim.id + ":" + claim.blockNumber} className="border border-line bg-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs uppercase tracking-[.16em] text-faint">Signed creator claim</p>
              <span className="text-xs text-body">{claim.revoked === true ? "Revoked" : claim.superseded === true ? "Superseded" : claim.active === true ? "Active" : claim.active === false ? "Expired or inactive" : "Status unavailable"}</span>
            </div>
            <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
              <div><dt className="text-faint">Creator wallet</dt><dd className="mt-1 break-all font-mono">{claim.creator}</dd></div>
              <div><dt className="text-faint">Collection</dt><dd className="mt-1 break-all font-mono">{claim.collection}</dd></div>
              <div><dt className="text-faint">Scope</dt><dd className="mt-1">{claim.tokenId === ((BigInt(1) << BigInt(256)) - BigInt(1)).toString() ? "Collection-wide" : "Token #" + claim.tokenId}</dd></div>
              <div><dt className="text-faint">Statement digest</dt><dd className="mt-1 break-all font-mono">{claim.statementHash}</dd></div>
              <div><dt className="text-faint">Content digest</dt><dd className="mt-1 break-all font-mono">{claim.contentHash}</dd></div>
              <div><dt className="text-faint">Submitted</dt><dd className="mt-1">{claim.createdAt ? new Date(claim.createdAt * 1000).toLocaleString() : "Timestamp unavailable"}</dd></div>
            </dl>
            <a href={externalURI(claim.evidenceURI)} target="_blank" rel="noreferrer" className="mt-4 inline-block break-all text-xs underline underline-offset-4">Open creator evidence document</a>
            <p className="mt-3 text-[11px] leading-5 text-faint">A wallet signature records authorization of a claim. It does not independently verify identity, authorship or copyright.</p>
            <ReportForm claimId={claim.id} contractAddress={configuration.address!} onSubmitted={() => setRefresh((value) => value + 1)} />
          </article>
        ))}
        {reports.map((report) => (
          <article key={report.id} className="border border-line bg-surface p-5">
            <p className="text-xs uppercase tracking-[.16em] text-faint">Community-submitted report · unreviewed</p>
            <p className="mt-3 break-all font-mono text-xs">Claim: {report.claimId}</p>
            {report.claimCollection ? <p className="mt-2 break-all text-xs">Subject: {report.claimCollection} · Token {report.claimTokenId} · Creator {report.claimCreator}</p> : <p className="mt-2 text-xs text-faint">Claim details could not be resolved from the configured contract.</p>}
            {report.claimEvidenceURI ? <a href={externalURI(report.claimEvidenceURI)} target="_blank" rel="noreferrer" className="mt-2 inline-block break-all text-xs underline underline-offset-4">Open original claim evidence</a> : null}
            <p className="mt-2 break-all font-mono text-xs">Reporter: {report.reporter}</p>
            <p className="mt-2 break-all font-mono text-xs">Reason digest: {report.reasonHash}</p>
            <a href={externalURI(report.evidenceURI)} target="_blank" rel="noreferrer" className="mt-3 inline-block break-all text-xs underline underline-offset-4">Open report evidence</a>
            <p className="mt-2 text-[11px] text-faint">{new Date(report.reportedAt * 1000).toLocaleString()}</p>
          </article>
        ))}
      </div>
      {range && configuration.startBlock !== undefined && range.from > configuration.startBlock ? (
        <div className="mt-6">
          <button type="button" disabled={olderLoading} onClick={() => void loadOlder()} className="border border-line px-4 py-3 text-xs disabled:opacity-50">{olderLoading ? "Loading older records…" : "Load older onchain records"}</button>
        </div>
      ) : null}
      <p className="mt-5 text-[11px] leading-5 text-faint">This view reads the configured contract&apos;s event logs directly from Base RPC in bounded 2,000-block windows. Reports are allegations, not moderation decisions or verified findings.</p>
    </section>
  );
}
