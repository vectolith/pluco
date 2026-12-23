"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BrowserProvider, Contract, Interface } from "ethers";
import { ArrowUpRight, Check, Copy, ExternalLink, Loader2 } from "lucide-react";
import { useCatalog } from "@/lib/market/use-catalog";
import { ethLabel, formatEth, shortAddress } from "@/lib/market/format";
import { traitShare } from "@/lib/market/rarity";
import { MarketItem, Offer } from "@/lib/market/types";
import { addOffer, asMarketOffer, loadOffers } from "@/lib/market/offers";
import { ActivityTable } from "./activity-table";
import { PriceSpark } from "./price-chart";
import { useWallet } from "@/components/wallet-provider";
import { BASE_MAINNET, loadChainConfig } from "@/lib/chain-config";
import { basescanAddress } from "@/lib/onchain";

const marketInterface = new Interface(["function buy(uint256 listingId)"]);

function TraitGrid({ item, siblings }: { item: MarketItem; siblings: MarketItem[] }) {
  if (!item.traits.length) {
    return <p className="border border-line bg-surface px-4 py-6 text-[12.5px] text-mute">This token publishes no attributes in its metadata.</p>;
  }
  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {item.traits.map((trait) => {
        const share = traitShare(siblings, trait);
        return (
          <div key={trait.type + trait.value} className="border border-line bg-surface px-3 py-2.5">
            <p className="text-[10px] uppercase tracking-[.16em] text-faint">{trait.type}</p>
            <p className="mt-1 truncate text-[13px] text-paper">{trait.value}</p>
            <p className="num mt-0.5 text-[11px] text-mute">{share === null ? "—" : share.toFixed(1) + "% have this"}</p>
          </div>
        );
      })}
    </div>
  );
}

export function ItemDetail() {
  const params = useSearchParams();
  const id = (params.get("id") || "").trim();
  const { loading, catalog, error } = useCatalog();
  const { account, provider, switchChain } = useWallet();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);
  const [localOffers, setLocalOffers] = useState<Offer[]>([]);

  useEffect(() => {
    setLocalOffers(loadOffers(typeof window === "undefined" ? null : window.localStorage).map(asMarketOffer));
  }, []);

  const item = useMemo(() => catalog?.items.find((row) => row.id === id) ?? null, [catalog, id]);
  const siblings = useMemo(
    () => (item && catalog ? catalog.items.filter((row) => row.collectionKey === item.collectionKey) : []),
    [catalog, item]
  );
  const collection = useMemo(
    () => (item && catalog ? catalog.collections.find((row) => row.key === item.collectionKey) ?? null : null),
    [catalog, item]
  );
      const events = useMemo(
        () => (catalog && item ? catalog.activity.filter((event) => event.itemId === item.id) : []),
        [catalog, item]
      );
          const offers = useMemo(
            () =>
              item
                ? [
                    ...(catalog?.offers ?? []).filter(
                      (offer) => offer.itemId === item.id || (offer.itemId === "" && offer.collectionKey === item.collectionKey)
                    ),
                    ...localOffers.filter((offer) => offer.itemId === item.id || (offer.itemId === "" && offer.collectionKey === item.collectionKey)),
                  ]
                : [],
            [catalog, item, localOffers]
          );
      const topOffer = useMemo(
        () => (offers.length ? offers.reduce((best, offer) => (offer.priceEth > best.priceEth ? offer : best)) : null),
        [offers]
      );
      const [offerValue, setOfferValue] = useState("");
      const [offerStatus, setOfferStatus] = useState("");

          function submitOffer(event: React.FormEvent) {
            event.preventDefault();
            if (!item) return;
            const value = Number(offerValue);
            if (!Number.isFinite(value) || value <= 0) {
              setOfferStatus("Enter an offer in ETH first.");
              return;
            }
            if (!account) {
              setOfferStatus("Connect your wallet to make an offer.");
              return;
            }
            const next = addOffer(typeof window === "undefined" ? null : window.localStorage, {
              itemId: item.id,
              collectionKey: item.collectionKey,
              collectionName: item.collectionName,
              tokenId: item.tokenId,
              priceEth: value,
              from: account,
            });
            if (!next) {
              setOfferStatus("Enter an offer in ETH first.");
              return;
            }
            setLocalOffers(next.map(asMarketOffer));
            setOfferValue("");
            setOfferStatus("Offer saved at " + value + " ETH from " + shortAddress(account) + ". Onchain bids need the V2 offer book, which is not deployed yet.");
          }

  useEffect(() => { setNotice(""); }, [id]);

  async function buy() {
    if (!item || item.listingId === null || item.priceEth === null) return;
    if (!provider || !account) { setNotice("Connect a wallet to buy this piece."); return; }
    setBusy(true);
    setNotice("");
    try {
      const config = await loadChainConfig();
      if (!config.marketplace || config.chainId !== BASE_MAINNET) throw new Error("Marketplace configuration is not valid for Base.");
      await switchChain(BASE_MAINNET);
      const wallet = new BrowserProvider(provider as never);
      const signer = await wallet.getSigner();
      if (config.registry) {
        const registry = new Contract(config.registry, ["function isActive(address) view returns (bool)"], wallet);
        const active = await registry.isActive(item.collectionKey);
        if (!active) throw new Error("Collection is delisted in the registry. Purchase aborted.");
      }
      const data = marketInterface.encodeFunctionData("buy", [item.listingId]);
      const tx = {
        from: account,
        to: config.marketplace,
        data,
        value: "0x" + BigInt(Math.round(item.priceEth * 1e18)).toString(16),
      };
      await provider.request({ method: "eth_call", params: [tx, "latest"] });
      const sent = await signer.sendTransaction(tx);
      setNotice("Transaction submitted: " + sent.hash);
      await sent.wait();
      setNotice("Purchase confirmed.");
    } catch (err) {
      const code = (err as { code?: number }).code;
      setNotice(code === 4001 ? "Transaction cancelled in wallet." : err instanceof Error ? err.message : "Transaction failed.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <div className="flex items-center gap-3 text-[13px] text-faint"><Loader2 size={14} className="animate-spin" /> Reading this item…</div>;
  }

  if (!item) {
    return (
      <div>
        <p className="eyebrow">Not found</p>
        <h1 className="mt-3 text-[26px]">No item at that id.</h1>
        <p className="mt-2 max-w-[460px] text-[13px] leading-6 text-body">{error ?? "The id does not match anything in the current catalog."}</p>
        <Link href="/explore" className="btn mt-5 text-[12px]">Back to explore</Link>
      </div>
    );
  }

  const isChain = item.source === "chain";

  return (
    <article>
      <nav className="flex flex-wrap items-center gap-2 text-[12px] text-faint">
        <Link href="/explore" className="hover:text-paper">Explore</Link>
        <span>/</span>
        {collection?.address ? (
          <Link href={"/collections/view/?address=" + collection.address} className="hover:text-paper">{item.collectionName}</Link>
        ) : (
          <span className="text-mute">{item.collectionName}</span>
        )}
        <span>/</span>
        <span className="num text-paper">#{item.tokenId}</span>
      </nav>

      <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
        <div>
          <div className="relative aspect-square overflow-hidden border border-line bg-[#0f0f0f]">
            {item.image ? (
              <img src={item.image} alt={item.name} className="h-full w-full object-contain" />
            ) : (
              <div className="grid h-full place-items-center bg-gradient-to-br from-white/[.14] via-[#121212] to-ink">
                <span className="text-[11px] uppercase tracking-[.3em] text-paper/50">{item.category}</span>
              </div>
            )}
          </div>

          <div className="mt-8">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-medium">Traits</h2>
              {item.rarityRank !== null ? <p className="num text-[11.5px] text-faint">Rarity rank {item.rarityRank} of {siblings.length}</p> : null}
            </div>
            <div className="mt-3"><TraitGrid item={item} siblings={siblings} /></div>
          </div>

          <div className="mt-8">
            <h2 className="text-[15px] font-medium">Activity</h2>
            <div className="mt-3">
              <ActivityTable events={events} empty="No events recorded for this token." />
            </div>
          </div>
        </div>

        <div className="lg:sticky lg:top-[80px] lg:self-start">
          <p className="text-[11px] uppercase tracking-[.2em] text-faint">{item.collectionName}</p>
          <h1 className="mt-2 text-[28px] leading-tight">{item.name}</h1>

          <p className="mt-2 flex items-center gap-2 text-[12px] text-mute">
            {isChain ? (
              <span className="border border-line-strong px-1.5 py-0.5 text-[10px] uppercase tracking-[.12em] text-paper">On Base</span>
            ) : (
              <span className="border border-line px-1.5 py-0.5 text-[10px] uppercase tracking-[.12em] text-mute">Curated · demo</span>
            )}
            <span className="num">Token #{item.tokenId}</span>
          </p>

          <div className="mt-5 border border-line bg-surface p-4">
            <p className="text-[10px] uppercase tracking-[.18em] text-faint">Current price</p>
            <p className="num mt-1 text-[26px] text-paper">{item.priceEth === null ? "Not listed" : formatEth(item.priceEth) + " ETH"}</p>
            {item.seller ? <p className="mt-1 font-mono text-[11px] text-faint">seller {shortAddress(item.seller)}</p> : null}

            <div className="mt-4 flex flex-col gap-2">
              {item.priceEth === null ? (
                <p className="border border-line px-3 py-2.5 text-[12px] leading-5 text-mute">
                  Nothing is listed for this token. Offers are recorded in this browser until the V2 offer book is onchain.
                </p>
              ) : item.listingId === null ? (
                <p className="border border-line px-3 py-2.5 text-[12px] leading-5 text-mute">
                  Curated inventory — this piece is not onchain, so it cannot be bought with a transaction.
                </p>
              ) : (
                <button type="button" onClick={() => void buy()} disabled={busy} className="btn justify-center text-[12.5px] disabled:opacity-50">
                  {busy ? <Loader2 size={14} className="animate-spin" /> : "Buy now"}
                </button>
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => { void navigator.clipboard?.writeText(item.id); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
                  className="btn-secondary flex flex-1 items-center justify-center gap-1.5 text-[11.5px]"
                >
                  {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? "Copied" : "Copy id"}
                </button>
                {collection?.address ? (
                  <a href={basescanAddress(collection.address)} target="_blank" rel="noreferrer" className="btn-secondary flex flex-1 items-center justify-center gap-1.5 text-[11.5px]">
                    Contract <ExternalLink size={11} />
                  </a>
                ) : null}
              </div>
            </div>

            {notice ? (
              <p role="status" className="mt-3 break-all border border-line px-3 py-2 text-[11.5px] leading-5 text-body">
                {notice}
                {notice.startsWith("Transaction submitted: ") ? (
                  <a className="link-underline ml-1.5 text-paper" href={"https://basescan.org/tx/" + notice.split(": ")[1]} target="_blank" rel="noreferrer">View</a>
                ) : null}
              </p>
            ) : null}
          </div>

              <div className="mt-4 border border-line bg-surface p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[10px] uppercase tracking-[.18em] text-faint">Top offer</p>
                  <p className="num text-[15px] text-paper">{topOffer ? formatEth(topOffer.priceEth) + " ETH" : "—"}</p>
                </div>
                {offers.length ? (
                  <p className="mt-1 text-[11px] text-faint">
                    {offers.length} {offers.length === 1 ? "offer" : "offers"}, incl. {offers.filter((offer) => offer.itemId === "").length} collection-wide
                  </p>
                ) : (
                  <p className="mt-1 text-[11px] text-faint">No offers yet.</p>
                )}
                <form onSubmit={submitOffer} className="mt-3 flex gap-2">
                  <input
                    value={offerValue}
                    onChange={(event) => setOfferValue(event.target.value)}
                    inputMode="decimal"
                    placeholder="Your offer in ETH"
                    aria-label="Your offer in ETH"
                    className="focus-ring min-w-0 flex-1 border border-line bg-ink px-2.5 py-2 text-[12px] text-paper placeholder:text-faint"
                  />
                  <button type="submit" className="btn-secondary text-[11.5px]">Make offer</button>
                </form>
                {offerStatus ? <p role="status" className="mt-2 text-[11px] leading-5 text-mute">{offerStatus}</p> : null}
                {offers.length ? (
                  <ul className="mt-3 divide-y divide-line border-t border-line text-[11.5px]">
                    {[...offers].sort((a, b) => b.priceEth - a.priceEth).slice(0, 4).map((offer) => (
                      <li key={offer.id} className="flex items-center justify-between gap-2 py-1.5">
                        <span className="num text-paper">{formatEth(offer.priceEth)} ETH</span>
                            <span className="truncate text-faint">
                              {offer.itemId === "" ? "collection offer" : "token offer"} · {offer.from ? shortAddress(offer.from) : "—"}
                              {offer.source === "local" ? " · yours" : ""}
                            </span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>

              {collection?.priceHistory && collection.priceHistory.length > 1 ? (
                <div className="mt-4 border border-line bg-surface p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[10px] uppercase tracking-[.18em] text-faint">Price history · 30d</p>
                    <PriceSpark points={collection.priceHistory} width={140} height={36} />
                  </div>
                </div>
              ) : null}

              <dl className="mt-4 divide-y divide-line border border-line text-[12px]">
            {[
              ["Contract", collection?.address ?? "Curated"],
              ["Token ID", String(item.tokenId)],
              ["Chain", isChain ? "Base (8453)" : "Off-chain demo"],
              ["Standard", isChain ? "ERC-721" : "—"],
              ["Collection floor", collection?.floorEth != null ? ethLabel(collection.floorEth) : "—"],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                <dt className="text-faint">{label}</dt>
                <dd className={"num truncate text-paper " + (label === "Contract" ? "font-mono text-[11px]" : "")}>{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-4 flex items-center justify-between text-[11.5px] text-faint">
            <span>Collection</span>
            {collection?.address ? (
              <Link href={"/collections/view/?address=" + collection.address} className="flex items-center gap-1 text-paper hover:underline">Open <ArrowUpRight size={11} /></Link>
            ) : (
              <span>{collection?.name ?? item.collectionName}</span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
