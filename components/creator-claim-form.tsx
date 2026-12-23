"use client";

import { useState } from "react";
import { BrowserProvider, Contract, isAddress, keccak256, toUtf8Bytes, ZeroHash } from "ethers";
import { ExternalLink, Loader2 } from "lucide-react";
import { useWallet } from "@/components/wallet-provider";
import { loadChainConfig, BASE_MAINNET } from "@/lib/chain-config";

const ABI = [
  "function nonces(address creator) view returns (uint256)",
  "function attest((address collection,uint256 tokenId,address creator,bytes32 statementHash,bytes32 contentHash,string evidenceURI,uint256 nonce,uint64 deadline,uint64 validUntil) authorization,bytes signature) returns (bytes32)",
  "event CreatorClaimed(bytes32 indexed claimId,address indexed collection,uint256 indexed tokenId,address creator,bytes32 statementHash,bytes32 contentHash,uint64 validUntil,uint256 nonce,string evidenceURI)",
];

const DOMAIN = { name: "PLUCO Creator Attestation", version: "1", chainId: BASE_MAINNET };
const TYPES = {
  CreatorClaim: [
    { name: "collection", type: "address" },
    { name: "tokenId", type: "uint256" },
    { name: "creator", type: "address" },
    { name: "statementHash", type: "bytes32" },
    { name: "contentHash", type: "bytes32" },
    { name: "evidenceURI", type: "string" },
    { name: "nonce", type: "uint256" },
    { name: "deadline", type: "uint64" },
    { name: "validUntil", type: "uint64" },
  ],
};

function resolveEvidenceURI(uri: string): string {
  if (uri.startsWith("ipfs://")) return "https://ipfs.io/ipfs/" + uri.slice(7);
  if (uri.startsWith("ar://")) return "https://arweave.net/" + uri.slice(5);
  return uri;
}

async function verifyEvidenceDocument(uri: string, statement: string, contentHash: string): Promise<void> {
  const response = await fetch(resolveEvidenceURI(uri), { cache: "no-store" });
  if (!response.ok) throw new Error("The public evidence document could not be fetched. Check the URI and public CORS access.");
  const declaredLength = Number(response.headers.get("content-length") || "0");
  if (declaredLength > 1_000_000) throw new Error("Evidence document exceeds the 1 MB verification limit.");
  const body = await response.text();
  if (body.length > 1_000_000) throw new Error("Evidence document exceeds the 1 MB verification limit.");

  let documentStatement = body;
  let documentContentHash = "";
  try {
    const parsed = JSON.parse(body) as Record<string, unknown>;
    if (typeof parsed.statement === "string") documentStatement = parsed.statement;
    if (typeof parsed.contentHash === "string") documentContentHash = parsed.contentHash;
  } catch {
    // Plain-text evidence documents use their complete text as the statement.
  }

  const expectedStatementHash = keccak256(toUtf8Bytes(statement.trim()));
  const observedStatementHash = keccak256(toUtf8Bytes(documentStatement.trim()));
  if (observedStatementHash !== expectedStatementHash) {
    throw new Error("The evidence document statement does not match the statement you entered.");
  }
  if (contentHash && documentContentHash.toLowerCase() !== contentHash.toLowerCase()) {
    throw new Error("The evidence document must include a matching contentHash field when an artwork hash is supplied.");
  }
}

const COLLECTION_WIDE = (BigInt(1) << BigInt(256)) - BigInt(1);

export function CreatorClaimForm() {
  const { account, provider, chainId, switchChain } = useWallet();
  const [collection, setCollection] = useState("");
  const [tokenId, setTokenId] = useState("");
  const [statement, setStatement] = useState("");
  const [contentHash, setContentHash] = useState("");
  const [evidenceURI, setEvidenceURI] = useState("");
  const [validDays, setValidDays] = useState("0");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [txHash, setTxHash] = useState("");

  async function submit() {
    setMessage("");
    setTxHash("");
    if (!account || !provider) { setMessage("Connect a wallet before submitting a creator claim."); return; }
    if (!isAddress(collection) || collection === "0x0000000000000000000000000000000000000000") {
      setMessage("Enter a valid collection contract address."); return;
    }
    if (!statement.trim()) { setMessage("Describe the authorship claim."); return; }
    if (!/^(https:\/\/|ipfs:\/\/|ar:\/\/)[^\s]{1,504}$/.test(evidenceURI)) { setMessage("Provide an HTTPS, IPFS or Arweave evidence URI (maximum 512 characters)."); return; }
    if (contentHash && !/^0x[0-9a-fA-F]{64}$/.test(contentHash)) {
      setMessage("Content hash must be a 32-byte hex value."); return;
    }
    if (tokenId && !/^\d+$/.test(tokenId)) { setMessage("Token ID must be a non-negative integer."); return; }
    const days = Number(validDays);
    if (!Number.isInteger(days) || days < 0 || days > 3650) {
      setMessage("Expiry must be between 0 and 3650 days."); return;
    }

    setBusy(true);
    try {
      setMessage("Verifying the public evidence document…");
      await verifyEvidenceDocument(evidenceURI, statement, contentHash);
      const config = await loadChainConfig();
      if (!config.creatorAttestation) {
        throw new Error("Creator attestation is not deployed or configured on Base. No signature or transaction was sent.");
      }
      if (chainId !== BASE_MAINNET) await switchChain(BASE_MAINNET);
      const wallet = new BrowserProvider(provider as never);
      const signer = await wallet.getSigner();
      const creator = await signer.getAddress();
      const contract = new Contract(config.creatorAttestation, ABI, wallet);
      const nonce = await contract.nonces(creator) as bigint;
      const now = Math.floor(Date.now() / 1000);
      const authorization = {
        collection,
        tokenId: tokenId ? BigInt(tokenId) : COLLECTION_WIDE,
        creator,
        statementHash: keccak256(toUtf8Bytes(statement.trim())),
        contentHash: contentHash || ZeroHash,
        evidenceURI,
        nonce,
        deadline: BigInt(now + 15 * 60),
        validUntil: days === 0 ? BigInt(0) : BigInt(now + days * 86400),
      };
      const domain = { ...DOMAIN, verifyingContract: config.creatorAttestation };
      const signature = await signer.signTypedData(domain, TYPES, authorization);
      const tx = await contract.attest(authorization, signature);
      setTxHash(String(tx.hash));
      setMessage("Claim transaction submitted. Waiting for Base confirmation…");
      const receipt = await tx.wait();
      if (!receipt || receipt.status !== 1) throw new Error("The claim transaction was not confirmed successfully.");
      setMessage("Creator claim confirmed on Base. This is a signed authorship claim, not independent proof of authorship.");
    } catch (error) {
      const code = (error as { code?: number } | null)?.code;
      setMessage(code === 4001 ? "The wallet request was rejected." : error instanceof Error ? error.message : "Creator claim failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="border border-line bg-surface p-6 sm:p-8">
      <div className="max-w-2xl">
        <p className="eyebrow">Creator attestation</p>
        <h2 className="mt-3 text-2xl font-semibold">Make an authorship claim.</h2>
        <p className="mt-3 text-sm leading-6 text-body">
          Your wallet signs a scoped statement and an evidence-document URI. A collection-wide claim applies to the collection; entering a token ID limits it to that existing ERC-721 token. A signature proves wallet authorization, not legal identity, copyright ownership or that the claim is true.
        </p>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <label className="grid gap-2 text-sm sm:col-span-2">
          <span>Collection contract</span>
          <input value={collection} onChange={(event) => setCollection(event.target.value)} placeholder="0x…" spellCheck={false} className="min-w-0 border border-line bg-[#0b0b0b] px-4 py-3 font-mono text-xs outline-none focus:border-line-strong" />
        </label>
        <label className="grid gap-2 text-sm">
          <span>Token ID <span className="text-faint">(optional; blank means collection-wide)</span></span>
          <input value={tokenId} onChange={(event) => setTokenId(event.target.value)} inputMode="numeric" placeholder="Leave blank for collection-wide" className="min-w-0 border border-line bg-[#0b0b0b] px-4 py-3 text-sm outline-none focus:border-line-strong" />
        </label>
        <label className="grid gap-2 text-sm">
          <span>Claim expiry</span>
          <select value={validDays} onChange={(event) => setValidDays(event.target.value)} className="border border-line bg-[#0b0b0b] px-4 py-3 text-sm outline-none focus:border-line-strong">
            <option value="0">No expiry</option><option value="30">30 days</option><option value="90">90 days</option><option value="365">1 year</option>
          </select>
        </label>
        <label className="grid gap-2 text-sm sm:col-span-2">
          <span>Authorship statement</span>
          <textarea value={statement} onChange={(event) => setStatement(event.target.value)} rows={4} maxLength={2000} placeholder="I created the artwork in this collection…" className="resize-y border border-line bg-[#0b0b0b] px-4 py-3 text-sm leading-6 outline-none focus:border-line-strong" />
          <span className="text-right text-[11px] text-faint">{statement.length}/2000</span>
        </label>
        <label className="grid gap-2 text-sm sm:col-span-2">
          <span>Evidence document URI <span className="text-faint">(required: HTTPS, IPFS or Arweave)</span></span>
          <span className="text-[11px] leading-5 text-faint">The public document must contain the exact statement text. If you enter an artwork hash, include the same value in its JSON contentHash field. PLUCO checks this before asking your wallet to sign.</span>
          <input value={evidenceURI} onChange={(event) => setEvidenceURI(event.target.value)} placeholder="ipfs://… or https://…" spellCheck={false} maxLength={512} className="min-w-0 border border-line bg-[#0b0b0b] px-4 py-3 font-mono text-xs outline-none focus:border-line-strong" />
        </label>
        <label className="grid gap-2 text-sm sm:col-span-2">
          <span>Artwork content hash <span className="text-faint">(optional SHA-256 / bytes32)</span></span>
          <input value={contentHash} onChange={(event) => setContentHash(event.target.value)} placeholder="0x followed by 64 hex characters" spellCheck={false} className="min-w-0 border border-line bg-[#0b0b0b] px-4 py-3 font-mono text-xs outline-none focus:border-line-strong" />
        </label>
      </div>

      <div className="mt-6 border border-line bg-[#0b0b0b] p-4 text-xs leading-5 text-mute">
        Connected wallet: <span className="font-mono text-paper">{account ?? "Not connected"}</span>
        <br />Network: {chainId === BASE_MAINNET ? "Base mainnet" : chainId ? "Switch to Base before signing" : "Not connected"}
        <br />Claims are public and permanent transaction history. Do not put private information in the statement.
      </div>
      <button type="button" disabled={busy} onClick={() => void submit()} className="mt-6 inline-flex min-h-11 items-center gap-2 border border-paper bg-paper px-5 py-3 text-sm font-medium text-black disabled:cursor-not-allowed disabled:opacity-50">
        {busy ? <><Loader2 size={15} className="animate-spin" /> Processing…</> : "Sign and submit claim"}
      </button>
      {message ? <p role="status" className="mt-4 break-words text-sm leading-6 text-body">{message}</p> : null}
      {txHash ? <a href={"https://basescan.org/tx/" + txHash} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm underline underline-offset-4">View transaction <ExternalLink size={13} /></a> : null}
    </section>
  );
}
