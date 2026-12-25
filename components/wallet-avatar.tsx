"use client";

/**
 * Account avatar for the embedded wallet: a 5x5 pixel grid whose letter is the first
 * character of the wallet address. Pure CSS grid, no image.
 */

export function WalletAvatar({ address, size = 36 }: { address: string; size?: number }) {
  const letter = (address.replace(/^0x/i, "")[0] ?? "0").toUpperCase();
  const code = letter.charCodeAt(0);
  const cells = Array.from({ length: 25 }, (_, i) => {
    // Deterministic pattern from the letter so each address gets a stable tile.
    const row = Math.floor(i / 5);
    const col = i % 5;
    const bit = (code >> ((row * 5 + col) % 7)) & 1;
    const border = row === 0 || row === 4 || col === 0 || col === 4;
    return border || bit === 1;
  });

  return (
    <span
      className="grid shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-surface-2"
      style={{ width: size, height: size }}
      aria-label={"Account " + address}
    >
      <span
        className="relative grid"
        style={{ gridTemplateColumns: "repeat(5, 1fr)", width: size * 0.72, height: size * 0.72 }}
      >
        {cells.map((on, i) => (
          <span key={i} style={{ background: on ? "#f5f5f3" : "transparent" }} />
        ))}
        <span
          className="absolute inset-0 grid place-items-center text-[10px] font-bold leading-none text-ink"
          style={{ textShadow: "none" }}
        >
          <span className="rounded-sm bg-paper px-0.5 text-[9px] leading-tight text-ink">{letter}</span>
        </span>
      </span>
    </span>
  );
}
