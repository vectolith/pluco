"use client";

/**
 * Wallet value chart: the recorded total over 1D / 1W / 1M as a filled line on the dot grid.
 */

import { useState } from "react";
import { pointsSince, type ValuePoint } from "@/lib/wallet/history";

const RANGES = ["1D", "1W", "1M"] as const;

export function PortfolioChart({ points }: { points: ValuePoint[] }) {
  const [range, setRange] = useState<(typeof RANGES)[number]>("1D");
  const series = pointsSince(points, range);
  const width = 340;
  const height = 140;

  let path = "";
  if (series.length > 1) {
    const values = series.map((p) => p.usd);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min || 1;
    path = series
      .map((p, index) => {
        const x = (index / (series.length - 1)) * width;
        const y = height - ((p.usd - min) / span) * (height - 12) - 6;
        return `${index === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }

  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <div className="relative h-[140px] w-full">
        <div className="grid-noise absolute inset-0 opacity-40" />
        {path ? (
          <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="relative h-full w-full">
            <path d={`${path} L${width},${height} L0,${height} Z`} fill="rgba(255,255,255,0.06)" stroke="none" />
            <path d={path} fill="none" stroke="currentColor" strokeWidth="1.5" className="text-paper" />
          </svg>
        ) : (
          <p className="relative flex h-full items-center justify-center text-[12px] text-faint">
            Value history builds as you open the wallet.
          </p>
        )}
      </div>
      <div className="mt-3 flex gap-2">
        {RANGES.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setRange(option)}
            className={
              range === option
                ? "rounded-full border border-paper px-3 py-1 text-[12px] text-paper"
                : "rounded-full border border-line px-3 py-1 text-[12px] text-mute"
            }
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
