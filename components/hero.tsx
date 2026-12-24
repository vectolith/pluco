"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { useCatalog } from "@/lib/market/use-catalog";
import { formatEth } from "@/lib/market/format";
import { EthIcon } from "./eth-icon";
import { GenerativeTile } from "./market/generative-tile";

/** Home hero: headline, search, and a collage of live listings from Base. */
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
    <section className="relative overflow-hidden border-b border-line">
      <div className="pointer-events-none absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-accent/25 blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-48 right-[-10%] h-[520px] w-[520px] rounded-full bg-[#7b61ff]/20 blur-[140px]" />
      <div className="grid-noise absolute inset-0 opacity-50" />

      <div className="wrap relative grid gap-12 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3.5 py-1.5 text-[12px] text-body backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Live on Base · settles in ETH
          </span>

          <h1 className="mt-6 text-[38px] font-semibold leading-[1.05] tracking-[-0.04em] sm:text-[50px] lg:text-[54px]">
            Discover, collect, and sell{" "}
            <span className="bg-gradient-to-r from-accent-2 via-[#7b61ff] to-[#e879f9] bg-clip-text text-transparent">
              extraordinary art
            </span>
          </h1>

          <p className="mt-6 max-w-[520px] text-[15px] leading-7 text-body">
            PLUCO is an open art marketplace on Base. Browse collections, collect pieces, or bring your own work — no application, no gatekeeper.
          </p>

          <form onSubmit={search} className="mt-8 flex max-w-[560px] items-center gap-2 rounded-full border border-line bg-surface p-1.5 shadow-[0_12px_40px_rgba(0,0,0,.35)]" role="search">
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

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/explore" className="btn-secondary h-11">Explore items</Link>
            <Link href="/mint" className="btn-secondary h-11">Create a piece</Link>
          </div>

          <dl className="mt-10 grid max-w-[560px] grid-cols-3 gap-3">
            {[
              ["Items listed", listed.toLocaleString()],
              ["Collections", collections.toLocaleString()],
              ["Marketplace fee", "2.5%"],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-line bg-surface/70 px-4 py-3 backdrop-blur">
                <dt className="text-[11px] text-faint">{label}</dt>
                <dd className="num mt-1 text-[20px] font-semibold text-paper">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative hidden h-[460px] sm:block">
          {(featured.length ? featured : [null, null, null]).map((item, index) => {
            const offsets = [
              "left-0 top-10 -rotate-6",
              "left-[30%] top-0 rotate-2 z-10",
              "right-0 top-24 rotate-6",
            ];
            const tone = ["bg-gradient-to-br from-accent/60 to-[#1e1b4b]", "bg-gradient-to-br from-[#7b61ff]/60 to-[#1e1b4b]", "bg-gradient-to-br from-[#12b3a8]/50 to-[#0d1f1e]"][index];
            return (
              <Link
                key={item?.id ?? index}
                href={item ? "/items/view/?id=" + encodeURIComponent(item.id) : "/explore"}
                className={"group absolute w-[46%] overflow-hidden rounded-2xl border border-white/15 bg-surface/90 p-2.5 shadow-[0_24px_70px_rgba(0,0,0,.55)] backdrop-blur transition duration-300 hover:z-20 hover:-translate-y-2 " + offsets[index]}
              >
                <div className={"relative aspect-square overflow-hidden rounded-xl " + tone}>
                  {item?.image ? (
                    // eslint-disable-next-line @next/next/no-img-element -- marketplace art comes from arbitrary gateways
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  ) : item ? (
                    <GenerativeTile seed={item.id} label={item.name} />
                  ) : (
                    <div className="grid h-full place-items-center">
                      <span className="text-[11px] uppercase tracking-[.3em] text-white/60">PLUCO</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 px-1.5 pb-1 pt-2.5">
                  <p className="truncate text-[12px] font-semibold text-white">{item?.name ?? "Explore PLUCO"}</p>
                  <span className="flex shrink-0 items-center gap-1 text-[11px] font-semibold text-white">
                    {item?.priceEth != null ? <><EthIcon size={9} className="text-accent-2" />{formatEth(item.priceEth)}</> : "→"}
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
