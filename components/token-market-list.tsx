"use client";

/**
 * Tradeable tokens on Base with their live market data: price, 24h change, market cap,
 * volume. Tapping a token opens its chart, contract and chain.
 */

import { useEffect, useState } from "react";
import { TokenIcon } from "@/components/token-icon";

type Token = { symbol: string; name: string; id: string; address?: string };

type Market = {
  current_price?: number;
  price_change_percentage_24h?: number;
  market_cap?: number;
  total_volume?: number;
};

const TOKENS: Token[] = [
  { symbol: "ETH", name: "Ethereum", id: "ethereum" },
  { symbol: "WETH", name: "Wrapped Ether", id: "weth", address: "0x4200000000000000000000000000000000000006" },
  { symbol: "USDC", name: "USD Coin", id: "usd-coin", address: "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913" },
  { symbol: "USDT", name: "Tether", id: "tether", address: "0xfde4c96c8593536e31f229ea8f37b2ada2699bb2" },
  { symbol: "DAI", name: "Dai", id: "dai", address: "0x50c5725949a6f0c72e6c4a641f24049a917db0cb" },
  { symbol: "cbBTC", name: "Coinbase Wrapped BTC", id: "coinbase-wrapped-btc", address: "0xcbb7c0000ab88b473b1f5afd9ef808440eed33bf" },
  { symbol: "USDG", name: "Global Dollar", id: "global-dollar", address: "0x5fc5360d0400a0fd4f2af552add042d716f1d168" },
];

function usd(value: number) {
  return "$" + value.toLocaleString(undefined, { maximumFractionDigits: value < 1 ? 4 : 2 });
}

function compact(value: number) {
  return "$" + value.toLocaleString(undefined, { notation: "compact", maximumFractionDigits: 2 });
}

export function TokenMarketList() {
  const [markets, setMarkets] = useState<Record<string, Market>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [series, setSeries] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const ids = TOKENS.map((t) => t.id).join(",");
    fetch(
      "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=" +
        ids +
        "&price_change_percentage=24h"
    )
      .then((res) => res.json())
      .then((data: (Market & { id?: string })[]) => {
        const next: Record<string, Market> = {};
        for (const token of TOKENS) {
          const row = data.find((d) => d.id === token.id);
          if (row) next[token.symbol] = row;
        }
        setMarkets(next);
      })
      .catch(() => setError("Live market data is not loading right now."));
  }, []);

  useEffect(() => {
    if (!selected) {
      setSeries([]);
      return;
    }
    const token = TOKENS.find((t) => t.symbol === selected);
    if (!token) return;
    fetch("https://api.coingecko.com/api/v3/coins/" + token.id + "/market_chart?vs_currency=usd&days=1")
      .then((res) => res.json())
      .then((data: { prices?: [number, number][] }) => setSeries((data.prices ?? []).map((p) => p[1])))
      .catch(() => setSeries([]));
  }, [selected]);

  const width = 320;
  const height = 90;
  let path = "";
  if (series.length > 1) {
    const min = Math.min(...series);
    const max = Math.max(...series);
    const span = max - min || 1;
    path = series
      .map((value, index) => {
        const x = (index / (series.length - 1)) * width;
        const y = height - ((value - min) / span) * (height - 10) - 5;
        return `${index === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }

  return (
    <section>
      <h2 className="text-[18px] font-semibold">All tradeable tokens</h2>
      {error ? <p className="mt-2 text-[12px] text-gold">{error}</p> : null}
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {TOKENS.map((token) => {
          const open = selected === token.symbol;
          const m = markets[token.symbol];
          const change = m?.price_change_percentage_24h;
          const up = (change ?? 0) >= 0;
          return (
            <li key={token.symbol}>
              <button
                type="button"
                onClick={() => setSelected(open ? null : token.symbol)}
                className="flex w-full items-center gap-3 py-2.5 text-left"
              >
                <TokenIcon symbol={token.symbol} address={token.address} size={26} chain="base" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium text-paper">{token.name}</span>
                  <span className="num block text-[11px] text-mute">
                    {change === undefined ? "" : `${up ? "\u25b2" : "\u25bc"} ${Math.abs(change).toFixed(2)}% · `}
                    {m?.market_cap ? `cap ${compact(m.market_cap)}` : ""}
                  </span>
                </span>
                <span className="num shrink-0 text-[12.5px] text-body">
                  {m?.current_price === undefined ? "—" : usd(m.current_price)}
                </span>
              </button>
              {open ? (
                <div className="pb-3">
                  {path ? (
                    <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="h-[90px] w-full">
                      <path d={path} fill="none" stroke="currentColor" strokeWidth="1.5" className="text-paper" />
                    </svg>
                  ) : (
                    <p className="text-[12px] text-faint">Loading chart…</p>
                  )}
                  <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-[11.5px]">
                    <div className="flex justify-between">
                      <dt className="text-mute">24h volume</dt>
                      <dd className="num text-paper">{m?.total_volume ? compact(m.total_volume) : "—"}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-mute">Market cap</dt>
                      <dd className="num text-paper">{m?.market_cap ? compact(m.market_cap) : "—"}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-mute">Chain</dt>
                      <dd className="text-paper">Base</dd>
                    </div>
                    {token.address ? (
                      <div className="flex justify-between gap-2">
                        <dt className="text-mute">Contract</dt>
                        <dd className="truncate font-mono text-paper">{token.address.slice(0, 6)}…{token.address.slice(-4)}</dd>
                      </div>
                    ) : null}
                  </dl>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
