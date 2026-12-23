"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useCatalog } from "@/lib/market/use-catalog";
import { useWallet } from "@/components/wallet-provider";
import { ItemGrid } from "./item-card";
import { ActivityTable } from "./activity-table";
import { formatEth, shortAddress } from "@/lib/market/format";
import { isAddress } from "@/lib/chain-config";
import { asMarketOffer, loadOffers } from "@/lib/market/offers";
import type { Offer } from "@/lib/market/types";

/**
 * A public portfolio view. Ownership itself is not enumerable from these
 * contracts, so this shows what the marketplace can prove about an address:
 * listings it has live, and the events it appears in.
 */
export function ProfileView() {
  const params = useSearchParams();
      const { account } = useWallet();
      const address = (params.get("address") || account || "").trim().toLowerCase();
      const { loading, catalog } = useCatalog();
      const [localOffers, setLocalOffers] = useState<Offer[]>([]);

      useEffect(() => {
        setLocalOffers(loadOffers(typeof window === "undefined" ? null : window.localStorage).map(asMarketOffer));
      }, []);

      const myOffers = useMemo(
        () => localOffers.filter((offer) => (offer.from ?? "").toLowerCase() === address),
        [localOffers, address]
      );

  const listed = useMemo(
    () => (catalog ? catalog.items.filter((item) => item.seller?.toLowerCase() === address) : []),
    [catalog, address]
  );
  const events = useMemo(
    () =>
      catalog
        ? catalog.activity.filter(
            (event) => event.from?.toLowerCase() === address || event.to?.toLowerCase() === address
          )
        : [],
    [catalog, address]
  );

  if (!address) {
    return (
      <div>
        <p className="eyebrow">Profile</p>
        <h1 className="mt-3 text-[26px]">Connect a wallet to see your listings.</h1>
        <p className="mt-2 max-w-[440px] text-[13px] leading-6 text-body">Or open a profile directly with /profile/view?address=0x…</p>
      </div>
    );
  }

  if (!isAddress(address)) {
    return <p className="text-[13px] text-gold">That is not a valid address.</p>;
  }

  if (loading) {
    return <div className="flex items-center gap-3 text-[13px] text-faint"><Loader2 size={14} className="animate-spin" /> Reading this address…</div>;
  }

  const floor = listed.map((item) => item.priceEth).filter((p): p is number => p !== null);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4 border-b border-line pb-6">
        <div className="grid h-16 w-16 place-items-center border border-line bg-surface-2 text-[18px] text-paper">
          {address.slice(2, 4).toUpperCase()}
        </div>
        <div>
          <h1 className="font-mono text-[18px] text-paper">{shortAddress(address)}</h1>
          <p className="mt-1 flex items-center gap-3 text-[12px] text-mute">
            <span className="num">{listed.length} listed</span>
            <span className="num">{events.length} events</span>
            {floor.length ? <span className="num">from {formatEth(Math.min(...floor))} ETH</span> : null}
          </p>
        </div>
        <a href={"https://basescan.org/address/" + address} target="_blank" rel="noreferrer" className="btn-secondary ml-auto text-[11.5px]">Basescan</a>
      </div>

      <section className="mt-8">
        <div className="flex items-end justify-between">
          <h2 className="text-[15px] font-medium">Listed by this address</h2>
          <Link href="/explore" className="text-[12px] text-mute hover:text-paper">Explore</Link>
        </div>
        <div className="mt-3">
          {listed.length ? (
            <ItemGrid items={listed} />
          ) : (
            <p className="border border-line bg-surface px-5 py-8 text-[13px] text-mute">Nothing is listed by this address right now.</p>
          )}
        </div>
      </section>

          <section className="mt-8">
            <h2 className="text-[15px] font-medium">Offers from this browser</h2>
            <div className="mt-3">
              {myOffers.length ? (
                <ul className="divide-y divide-line border border-line text-[12px]">
                  {[...myOffers].sort((a, b) => b.priceEth - a.priceEth).map((offer) => (
                    <li key={offer.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                      <span className="truncate text-mute">
                        {offer.itemId ? (
                          <Link href={"/items/view/?id=" + encodeURIComponent(offer.itemId)} className="text-paper hover:underline">
                            {offer.collectionName}{offer.tokenId !== null ? " #" + offer.tokenId : ""}
                          </Link>
                        ) : (
                          <span className="text-paper">{offer.collectionName} · collection offer</span>
                        )}
                      </span>
                      <span className="num shrink-0 text-paper">{formatEth(offer.priceEth)} ETH</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="border border-line bg-surface px-5 py-6 text-[12.5px] text-mute">
                  No offers from this browser for this address. Offers are saved locally until the V2 offer book is onchain.
                </p>
              )}
            </div>
          </section>

          <section className="mt-8">
            <h2 className="text-[15px] font-medium">Activity</h2>
        <div className="mt-3">
          <ActivityTable events={events} empty="No marketplace events involving this address." />
        </div>
      </section>
    </div>
  );
}
