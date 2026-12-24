"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { useCatalog } from "@/lib/market/use-catalog";
import { formatEth } from "@/lib/market/format";
import { EthIcon } from "./eth-icon";
import { ArtworkUnavailable } from "./market/generative-tile";

export function Hero() {
  const { catalog } = useCatalog();
  const [query, setQuery] = useState("");
  const router = useRouter();

  const featured = useMemo(
    () => (catalog?.items ?? []).filter((item) => item.priceEth !== null).slice(0, 3),
    [catalog]
  );

  const listed = (catalog?.items ?? []).filter((item) => item.priceEth !== null).length;
  const collections = catalog?.collections.length ?? 0;

  function search(event: React.FormEvent) {
    event.preventDefault();
    const value = query.trim();
    router.push(value ? "/explore/?q=" + encodeURIComponent(value) : "/explore/");
  }

  return (
    <section className="market-enter relative overflow-hidden border-b border-line">
      <div className="grid-noise absolute inset-0 opacity-30" />
      <div className="wrap relative grid gap-7 py-9 sm:py-11 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-14">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3 py-1 text-[11px] text-body backdrop-blur">
            <span className="live-indicator h-1.5 w-1.5 rounded-full bg-paper" />
            Live on Base · settles in ETH
          </span>

          <h1 className="mt-4 max-w-[720px] text-[34px] font-semibold leading-[1.04] tracking-[-0.045em] sm:text-[44px] lg:text-[50px]">
            Discover, collect, and sell extraordinary art
          </h1>

          <p className="mt-3 max-w-[520px] text-[14px] leading-6 text-body">
            PLUCO is an open art marketplace on Base. Browse collections, collect pieces, or bring your own work — no application, no gatekeeper.
          </p>

          <form onSubmit={search} className="mt-5 flex max-w-[560px] items-center gap-2 rounded-full border border-line bg-surface p-1.5 shadow-[0_12px_40px_rgba(0,0,0,.08)]" role="search">
            <Search size={17} className="ml-3 shrink-0 text-faint" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search items, collections, and accounts"
              aria-label="Search PLUCO"
              className="h-11 min-w-0 flex-1 bg-transparent text-[14px] text-paper outline-none placeholder:text-faint"
            />
            <button type="submit" className="btn h-11 shrink-0 px-5">
              Search <ArrowRight size={14} />
            </button>
          </form>

          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/explore" className="btn-secondary h-11">Explore items</Link>
            <Link href="/launch" className="btn-secondary h-11">Create a collection</Link>
          </div>

          <dl className="mt-6 grid max-w-[560px] grid-cols-3 gap-2">
            {[
              ["Items listed", listed.toLocaleString()],
              ["Collections", collections.toLocaleString()],
              ["Marketplace fee", "2.5%"],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-line bg-surface/70 px-3 py-2.5 backdrop-blur">
                <dt className="text-[11px] text-faint">{label}</dt>
                <dd className="num mt-1 text-[20px] font-semibold text-paper">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative hidden h-[380px] sm:block">
          {(featured.length ? featured : [null, null, null]).map((item, index) => {
            const offsets = [
              "left-0 top-10 -rotate-6",
              "left-[30%] top-0 rotate-2 z-10",
              "right-0 top-24 rotate-6",
            ];
            const tone = ["bg-gradient-to-br from-neutral-300 to-neutral-100", "bg-gradient-to-br from-neutral-200 to-neutral-50", "bg-gradient-to-br from-neutral-300 to-neutral-100"][index];
            return (
              <Link
                key={item?.id ?? index}
                href={item ? "/items/view/?id=" + encodeURIComponent(item.id) : "/explore"}
                className={"group absolute w-[46%] overflow-hidden rounded-2xl border border-line bg-surface p-2.5 shadow-[0_24px_70px_rgba(0,0,0,.12)] backdrop-blur transition duration-300 hover:z-20 hover:-translate-y-2 " + offsets[index]}
              >
                <div className={"relative aspect-square overflow-hidden rounded-xl " + tone}>
                  {item?.image ? (
                    // eslint-disable-next-line @next/next/no-img-element -- marketplace art comes from arbitrary gateways
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  ) : item ? (
                    <ArtworkUnavailable label={item.name} />
                  ) : (
                    <div className="grid h-full place-items-center">
                      <span className="text-[11px] uppercase tracking-[.3em] text-neutral-500">PLUCO</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 px-1.5 pb-1 pt-2.5">
                  <p className="truncate text-[12px] font-semibold text-paper">{item?.name ?? "Explore PLUCO"}</p>
                  <span className="flex shrink-0 items-center gap-1 text-[11px] font-semibold text-paper">
                    {item?.priceEth != null ? <><EthIcon size={9} className="text-paper" />{formatEth(item.priceEth)}</> : "→"}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
