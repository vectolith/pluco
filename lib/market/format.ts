/** Small, dependency-free formatters shared by every market surface. */

export function formatEth(value: number | null | undefined, maxDigits = 4): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  if (value === 0) return "0";
  const abs = Math.abs(value);
  if (abs < 0.0001) return value.toExponential(2);
  const digits = abs >= 1000 ? 0 : abs >= 1 ? Math.min(maxDigits, 4) : Math.min(maxDigits, 5);
  return Number(value.toFixed(digits)).toLocaleString("en-US", { maximumFractionDigits: digits });
}

export function ethLabel(value: number | null | undefined): string {
  return value === null || value === undefined ? "—" : formatEth(value) + " ETH";
}

export function compact(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  if (Math.abs(value) < 1000) return String(value);
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

export function shortAddress(address: string | null | undefined): string {
  if (!address) return "—";
  if (address.length < 12) return address;
  return address.slice(0, 6) + "…" + address.slice(-4);
}

export function timeAgo(seconds: number | null): string {
  if (seconds === null) return "—";
  const delta = Math.max(1, Math.floor(Date.now() / 1000) - seconds);
  if (delta < 60) return delta + "s ago";
  if (delta < 3600) return Math.floor(delta / 60) + "m ago";
  if (delta < 86400) return Math.floor(delta / 3600) + "h ago";
  if (delta < 2592000) return Math.floor(delta / 86400) + "d ago";
  return Math.floor(delta / 2592000) + "mo ago";
}

export function percent(value: number | null | undefined, digits = 1): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return (value > 0 ? "+" : "") + value.toFixed(digits) + "%";
}

/** Total price of a sweep, so a buyer sees the number before confirming. */
export function sweepTotal(prices: number[]): number {
  return prices.reduce((sum, price) => sum + price, 0);
}
