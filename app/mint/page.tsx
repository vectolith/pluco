"use client";

import { useEffect, useMemo, useState } from "react";
import { Interface, type InterfaceAbi } from "ethers";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { ArtworkUploader } from "@/components/artwork-uploader";
import { WalletButtons } from "@/components/wallet-buttons";
import { useWallet } from "@/components/wallet-provider";
import { formatEth, loadChainConfig, networkFor, short, type ChainConfig } from "@/lib/chain-config";
import { verifyPublicTokenMetadata } from "@/lib/metadata-validation";
import { verifyMintReceipt } from "@/lib/mint-receipt";

const READS = ["totalMinted", "maxSupply", "saleOpen", "mintPrice", "owner"] as const;

function encodeRead(contractInterface: Interface, functionName: typeof READS[number]): string {
  return contractInterface.encodeFunctionData(functionName);
}

export default function MintPage() {
  const { account, provider, switchChain, switchToBase, onBase, error } = useWallet();
  const [config, setConfig] = useState<ChainConfig | null>(null);
  const [contractInterface, setContractInterface] = useState<Interface | null>(null);
  const [selectedContract, setSelectedContract] = useState("");
  const [uri, setUri] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [txHash, setTxHash] = useState<string | null>(null);
  const [refresh, setRefresh] = useState(0);

  const contract = selectedContract || config?.originals || "";
  const net = config ? networkFor(config.chainId) : null;
  const readContext = useMemo(() => ({ provider, contract, onBase }), [provider, contract, onBase]);
  const [snapshot, setSnapshot] = useState<{
    context: typeof readContext;
    data: { minted: number; supply: number; open: boolean; priceWei: bigint; owner: string } | null;
    error: string | null;
  } | null>(null);
  const current = snapshot?.context === readContext ? snapshot : null;
  const minted = current?.data?.minted ?? null;
  const supply = current?.data?.supply ?? null;
  const open = current?.data?.open ?? null;
  const priceWei = current?.data?.priceWei ?? BigInt(0);
  const priceLoaded = current?.data != null;
  const isCollectionOwner = Boolean(account && current?.data?.owner && account.toLowerCase() === current.data.owner.toLowerCase());

  useEffect(() => {
    loadChainConfig().then(setConfig);
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
    void fetch(basePath + "/contracts/VectolithOriginals.json")
      .then((response) => {
        if (!response.ok) throw new Error("The verified collection ABI could not be loaded.");
        return response.json();
      })
      .then((artifact: { abi?: unknown }) => {
        if (!Array.isArray(artifact.abi)) throw new Error("The collection artifact does not contain an ABI.");
        setContractInterface(new Interface(artifact.abi as InterfaceAbi));
      })
      .catch(() => setContractInterface(null));
    const requested = new URLSearchParams(window.location.search).get("collection");
    if (requested && /^0x[0-9a-fA-F]{40}$/.test(requested)) setSelectedContract(requested);
  }, []);

  useEffect(() => {
    const { provider, contract, onBase } = readContext;
    if (!provider || !contract || !onBase || !contractInterface) return;
    let active = true;
    const id = window.setTimeout(() => {
      setSnapshot({ context: readContext, data: null, error: null });
      void (async () => {
        try {
          const results = await Promise.all(
            READS.map((functionName) =>
              provider.request({ method: "eth_call", params: [{ to: contract, data: encodeRead(contractInterface, functionName) }, "latest"] }),
            ),
          );
          const data = {
            minted: Number(BigInt(results[0] as string)),
            supply: Number(BigInt(results[1] as string)),
            open: BigInt(results[2] as string) === BigInt(1),
            priceWei: BigInt(results[3] as string),
            owner: "0x" + String(results[4]).slice(-40),
          };
          if (active) setSnapshot({ context: readContext, data, error: null });
        } catch {
          if (active) setSnapshot({ context: readContext, data: null, error: "Could not load mint details from Base. Check your wallet connection and retry." });
        }
      })();
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(id);
    };
  }, [readContext, refresh, contractInterface]);

  async function mint() {
    if (!provider || !account || !contract || !config || !contractInterface || !priceLoaded) return;
    const target = uri.trim();
    if (!target) {
      setStatus("Add the metadata URI for this piece first.");
      return;
    }
    setBusy(true);
    setStatus("Checking public metadata and artwork…");
    try {
      await verifyPublicTokenMetadata(target);
      setStatus("Metadata and artwork are publicly reachable. Confirm the transaction in your wallet…");
      await switchChain(config.chainId);
      const currentPrice = BigInt(await provider.request({
        method: "eth_call",
        params: [{ to: contract, data: encodeRead(contractInterface, "mintPrice") }, "latest"],
      }) as string);
      if (currentPrice !== priceWei) {
        setSnapshot((previous) => previous?.context === readContext && previous.data
          ? { ...previous, data: { ...previous.data, priceWei: currentPrice } }
          : previous);
        setStatus("The mint price changed. Review the updated price before trying again.");
        return;
      }
      const transaction = { from: account, to: contract, data: contractInterface.encodeFunctionData("mint", [target]), value: "0x" + currentPrice.toString(16) };
      await provider.request({ method: "eth_call", params: [transaction, "latest"] });
      const hash = (await provider.request({
        method: "eth_sendTransaction",
        params: [transaction],
      })) as string;
      setTxHash(hash);
      setStatus("Transaction submitted. Waiting for confirmation…");
      let receipt: { status?: string; logs?: Array<{ address?: string; topics?: string[]; data?: string }> } | null = null;
      for (let attempt = 0; attempt < 40; attempt++) {
        receipt = (await provider.request({
          method: "eth_getTransactionReceipt",
          params: [hash],
        })) as { status?: string } | null;
        if (receipt) break;
        await new Promise((resolve) => window.setTimeout(resolve, 2500));
      }
      if (!receipt) {
        setStatus("Transaction is still pending or receipt timed out. Verify it on BaseScan before assuming the mint completed.");
        return;
      }
      const tokenId = await verifyMintReceipt({
        receipt,
        contractInterface,
        contract,
        recipient: account,
        metadataUri: target,
        provider,
      });
      setUri("");
      setStatus("Mint confirmed on Base. Token #" + tokenId + " is owned by your connected wallet and its on-chain metadata URI matches the uploaded artwork.");
      setRefresh((value) => value + 1);
    } catch (e) {
      const code = (e as { code?: number }).code;
      setStatus(code === 4001 ? "Request rejected in the wallet." : e instanceof Error ? e.message : "Mint failed.");
    } finally {
      setBusy(false);
    }
  }

  async function reserveMint() {
    if (!provider || !account || !contract || !contractInterface || !uri.trim() || !isCollectionOwner || soldOut) return;
    setBusy(true);
    setStatus("Checking public metadata and artwork…");
    try {
      await verifyPublicTokenMetadata(uri.trim());
      setStatus("Metadata and artwork are publicly reachable. Confirm the creator mint in your wallet…");
      await switchChain(config?.chainId ?? 8453);
      const transaction = { from: account, to: contract, data: contractInterface.encodeFunctionData("ownerMint", [account, uri.trim()]) };
      await provider.request({ method: "eth_call", params: [transaction, "latest"] });
      const hash = String(await provider.request({ method: "eth_sendTransaction", params: [transaction] }));
      setTxHash(hash);
      setStatus("Creator mint submitted. Waiting for confirmation…");
      let receipt: { status?: string } | null = null;
      for (let attempt = 0; attempt < 40; attempt++) {
        receipt = await provider.request({ method: "eth_getTransactionReceipt", params: [hash] }) as { status?: string; logs?: Array<{ address?: string; topics?: string[]; data?: string }> } | null;
        if (receipt) break;
        await new Promise((resolve) => window.setTimeout(resolve, 2500));
      }
      if (!receipt) {
        setStatus("Creator mint is still pending or the receipt timed out. Verify it on BaseScan before assuming it completed.");
        return;
      }
      const tokenId = await verifyMintReceipt({
        receipt,
        contractInterface,
        contract,
        recipient: account,
        metadataUri: uri.trim(),
        provider,
      });
      setUri("");
      setStatus("Piece #" + tokenId + " created and verified on Base. Its owner and on-chain metadata URI match this wallet and artwork. The creator reserve mint does not charge the public mint price; network gas still applies.");
      setRefresh((value) => value + 1);
    } catch (e) {
      const code = (e as { code?: number }).code;
      setStatus(code === 4001 ? "Request rejected in the wallet." : e instanceof Error ? e.message : "Creator mint failed.");
    } finally {
      setBusy(false);
    }
  }

  const soldOut = minted !== null && supply !== null && minted >= supply;

  return (
    <main>
      <PageHero
        eyebrow="VECTOLITH"
        title="One-of-one digital art, on-chain."
        body="Every piece is a single ERC-721 token with its own metadata. The collection exposes EIP-2981 royalty information; its owner can change the royalty setting, and resale venues decide whether to honor it. No editions, no reruns."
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
                <p className="mt-1 text-2xl font-semibold">{priceLoaded ? formatEth(priceWei) + " ETH" : "—"}</p>
                <p className="mt-1 text-xs text-faint">paid in {net ? net.currency : "ETH"}</p>
              </div>
              <div>
                <p className="text-body">Sale</p>
                <p className="mt-1 text-2xl font-semibold">{open === null ? "—" : open ? "Open" : "Closed"}</p>
              </div>
              <div>
                <p className="text-body">Network</p>
                <p className="mt-1 text-2xl font-semibold">{net ? net.short : "—"}</p>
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
            {!contract ? (
              <>
                <p className="text-sm leading-6 text-body">
                  No collection is configured yet. Deploy one from the launch page — it takes one wallet signature and the
                  mint page picks it up automatically.
                </p>
                <Link
                  href="/launch"
                  className="focus-ring mt-5 inline-flex rounded-full bg-paper px-6 py-3 text-sm font-semibold text-ink"
                >
                  Launch a collection
                </Link>
              </>
            ) : !account ? (
              <div>
                <p className="mb-4 text-sm text-body">Choose how you want to connect.</p>
                <WalletButtons />
              </div>
            ) : !onBase ? (
              <button onClick={() => void switchToBase().catch(() => undefined)} className="focus-ring w-full rounded-full bg-paper px-6 py-4 text-sm font-semibold text-ink">
                Switch to Base
              </button>
            ) : soldOut && !isCollectionOwner ? (
              <p className="text-sm text-body">Sold out. Secondary listings live on OpenSea and Rarible.</p>
            ) : (
              <>
                <ArtworkUploader onUploaded={setUri} />
                <label className="mt-5 block">
                  <span className="text-xs text-body">Metadata JSON URI <span className="text-faint">(or paste an existing public URI)</span></span>
                  <input
                    value={uri}
                    onChange={(e) => setUri(e.target.value)}
                    placeholder="ipfs://… or https://…"
                    className="focus-ring mt-2 w-full rounded-lg border border-line bg-ink px-3 py-2 text-sm text-paper"
                  />
                  <span className="mt-2 block text-xs leading-5 text-faint">This must link to a public ERC-721 metadata JSON document containing the piece name and image URL. It is not an image upload field.</span>
                </label>
                <button
                  onClick={mint}
                  disabled={busy || !priceLoaded || open === false || !uri.trim()}
                  className="focus-ring mt-4 w-full rounded-full bg-paper px-6 py-4 text-sm font-semibold text-ink disabled:opacity-50"
                >
                  {busy
                    ? "Waiting for wallet…"
                    : open === false
                      ? "Sale not open yet"
                      : priceLoaded
                        ? "Mint for " + formatEth(priceWei) + " ETH"
                        : "Loading mint price…"}
                </button>
                {isCollectionOwner && !soldOut ? (
                  <button
                    onClick={reserveMint}
                    disabled={busy || !uri.trim()}
                    className="focus-ring mt-3 w-full rounded-full border border-line px-6 py-4 text-sm font-semibold text-paper disabled:opacity-50"
                  >
                    {busy ? "Waiting for wallet…" : "Create piece as collection owner"}
                  </button>
                ) : null}
                {isCollectionOwner ? <p className="mt-2 text-xs leading-5 text-faint">Creator reserve mint: no public mint price; Base network gas still applies. This requires the connected wallet to own this collection.</p> : null}
              </>
            )}

            <p className="mt-4 text-xs leading-5 text-faint">
              Connected wallet: {account ? short(account) : "none"}.
            </p>
            {error ? <p className="mt-3 text-sm leading-6 text-body">{error}</p> : null}
            {current?.error ? <div className="mt-3 text-sm leading-6 text-body">
              <p role="alert">{current.error}</p>
              <button type="button" onClick={() => setRefresh((value) => value + 1)} className="focus-ring mt-2 underline">Retry loading mint details</button>
            </div> : null}
            {status ? <p className="mt-4 text-sm leading-6 text-paper">{status}</p> : null}
            {txHash && net ? (
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-3 text-[13px]">
                <a className="link-underline text-body hover:text-paper" href={net.explorer + "/tx/" + txHash} target="_blank" rel="noreferrer">
                  View transaction
                </a>
                <a
                  className="link-underline text-body hover:text-paper"
                  href={"https://opensea.io/search?query=" + contract + "&type=item"}
                  target="_blank"
                  rel="noreferrer"
                >
                  Find on OpenSea
                </a>
              </div>
            ) : null}
            {txHash ? (
              <p className="mt-2 text-[11px] leading-5 text-faint">
                OpenSea indexes a contract a few hours after its first mint. Until it does, the search above returns nothing —
                the piece exists onchain regardless.
              </p>
            ) : null}
          </div>
        </div>
      </section>
    </main>
  );
}
