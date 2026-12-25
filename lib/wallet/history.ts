/**
 * Local value history for the wallet chart. Each unlock records the total USD value against
 * the time; the chart plots those points over 1D / 1W / 1M.
 */

export type ValuePoint = { t: number; usd: number };

const KEY = "pluco.wallet.history.v1";
const MAX_AGE_MS = 31 * 24 * 60 * 60 * 1000;

export function loadHistory(): ValuePoint[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ValuePoint[];
    return Array.isArray(parsed) ? parsed.filter((p) => typeof p?.t === "number" && typeof p?.usd === "number") : [];
  } catch {
    return [];
  }
}

export function recordValue(usd: number, now = Date.now()): ValuePoint[] {
  const points = loadHistory().filter((p) => now - p.t <= MAX_AGE_MS);
  const last = points[points.length - 1];
  // One point per minute at most.
  if (!last || now - last.t > 60_000) points.push({ t: now, usd });
  else points[points.length - 1] = { t: now, usd };
  try {
    localStorage.setItem(KEY, JSON.stringify(points));
  } catch {
    // Storage full or unavailable; the chart just has no history.
  }
  return points;
}

export function pointsSince(points: ValuePoint[], range: "1D" | "1W" | "1M", now = Date.now()): ValuePoint[] {
  const span = range === "1D" ? 86_400_000 : range === "1W" ? 7 * 86_400_000 : 30 * 86_400_000;
  return points.filter((p) => now - p.t <= span);
}
