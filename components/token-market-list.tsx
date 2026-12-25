"use client";

/**
 * Tradeable tokens on Base with their live USD price. Tapping a token loads its price
 * history and draws a small chart under the row.
 */

import { useEffect, useState } from "react";
import { TokenIcon } from "@/components/token-icon";

type Token = { symbol: string; name: string; id: string; address?: string };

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

export function TokenMarketList() {
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [series, setSeries] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const ids = TOKENS.map((t) => t.id).join(",");
    fetch("https://api.coingecko.com/api/v3/simple/price?ids=" + ids + "&vs_currencies=usd")
      .then((res) => res.json())
      .then((data: Record<string, { usd?: number }>) => {
        const next: Record<string, number> = {};
        for (const token of TOKENS) {
          const price = data[token.id]?.usd;
          if (typeof price === "number") next[token.symbol] = price;
        }
        setPrices(next);
      })
      .catch(() => setError("Live prices are not loading right now."));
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
          return (
            <li key={token.symbol}>
              <button
                type="button"
                onClick={() => setSelected(open ? null : token.symbol)}
                className="flex w-full items-center gap-3 py-2.5 text-left"
              >
                <TokenIcon symbol={token.symbol} address={token.address} size={26} chain="base" />
                <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-paper">{token.name}</span>
                <span className="num text-[12.5px] text-body">
                  {prices[token.symbol] === undefined ? "—" : usd(prices[token.symbol])}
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
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
