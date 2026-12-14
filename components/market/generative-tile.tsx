/**
 * Deterministic artwork for curated pieces.
 *
 * Demo inventory has no image file, so each token gets a generated mark instead
 * of an empty box. Seeded by the item id, so a piece looks the same on every
 * render, on every device. Artwork stays dark in both themes because it is
 * standing in for a photograph, not for chrome.
 */

function hash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed: number) {
  let state = seed || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

export function GenerativeTile({ seed, label }: { seed: string; label: string }) {
  const next = rng(hash(seed));
  const rotation = Math.floor(next() * 360);
  const accent = next() > 0.72;

  const layers = Array.from({ length: 5 }, (_, index) => {
    const kind = next();
    const x = next() * 100;
    const y = next() * 100;
    const scale = 12 + next() * 62;
    const opacity = 0.05 + next() * 0.16;
    const stroke = next() > 0.55;
    return { index, kind, x, y, scale, opacity, stroke };
  });

  return (
    <svg viewBox="0 0 100 100" role="img" aria-label={label} preserveAspectRatio="xMidYMid slice" className="h-full w-full">
      <defs>
        <linearGradient id={"g" + hash(seed)} x1="0" y1="0" x2="1" y2="1" gradientTransform={"rotate(" + rotation + " 0.5 0.5)"}>
          <stop offset="0%" stopColor={accent ? "#2a2118" : "#191919"} />
          <stop offset="100%" stopColor="#080808" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill={"url(#g" + hash(seed) + ")"} />
      {layers.map((layer) => {
        const stroke = accent ? "#e2b167" : "#f4f3f1";
        if (layer.kind > 0.62) {
          return (
            <circle
              key={layer.index}
              cx={layer.x}
              cy={layer.y}
              r={layer.scale / 2}
              fill="none"
              stroke={stroke}
              strokeWidth={0.35}
              opacity={layer.opacity + 0.08}
            />
          );
        }
        if (layer.kind > 0.3) {
          return (
            <rect
              key={layer.index}
              x={layer.x - layer.scale / 2}
              y={layer.y - layer.scale / 2}
              width={layer.scale}
              height={layer.scale * 0.04}
              fill={stroke}
              opacity={layer.opacity}
              transform={"rotate(" + layer.index * 37 + " " + layer.x + " " + layer.y + ")"}
            />
          );
        }
        return (
          <path
            key={layer.index}
            d={"M" + layer.x + " 0 L100 " + layer.y + " L" + (100 - layer.x) + " 100 L0 " + (100 - layer.y) + " Z"}
            fill={stroke}
            opacity={layer.opacity / 2.4}
          />
        );
      })}
    </svg>
  );
}
