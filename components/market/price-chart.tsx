"use client";

/** Small sparkline for a collection's sampled floor history. */
export function PriceSpark({
  points,
  width = 120,
  height = 36,
}: {
  points: { t: number; p: number }[] | undefined;
  width?: number;
  height?: number;
}) {
  if (!points || points.length < 2) return null;
  const ps = points.map((point) => point.p);
  const min = Math.min(...ps);
  const max = Math.max(...ps);
  const span = max - min || 1;

  const d = points
    .map((point, index) => {
      const x = (index / (points.length - 1)) * width;
      const y = height - ((point.p - min) / span) * (height - 4) - 2;
      return (index === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1);
    })
    .join(" ");

  const up = points[points.length - 1].p >= points[0].p;
  return (
    <svg viewBox={"0 0 " + width + " " + height} width={width} height={height} aria-hidden="true" className="overflow-visible">
      <path d={d} fill="none" stroke={up ? "#34d399" : "#f87171"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
