import type { ActivityEvent } from "./types.ts";

export type ActivityKindFilter = "all" | ActivityEvent["kind"];

export const ACTIVITY_KINDS: ActivityEvent["kind"][] = ["list", "update", "sale", "cancel"];

/** Filter activity events by kind; "all" returns the list unchanged. */
export function filterActivity(events: ActivityEvent[], kind: ActivityKindFilter): ActivityEvent[] {
  return kind === "all" ? events : events.filter((event) => event.kind === kind);
}

/** Count events per kind, including kinds with zero events. */
export function countActivityByKind(events: ActivityEvent[]): Record<ActivityEvent["kind"], number> {
  const counts: Record<ActivityEvent["kind"], number> = { list: 0, update: 0, sale: 0, cancel: 0, mint: 0, offer: 0 };
  for (const event of events) counts[event.kind] += 1;
  return counts;
}

/**
 * Merge a newly loaded page of activity into the existing list, dropping
 * duplicate ids (same log can appear across overlapping block ranges) and
 * keeping newest-first order by timestamp, then id for stability.
 */
export function mergeActivity(existing: ActivityEvent[], incoming: ActivityEvent[]): ActivityEvent[] {
  const seen = new Set<string>();
  const merged: ActivityEvent[] = [];
  for (const event of [...existing, ...incoming]) {
    if (seen.has(event.id)) continue;
    seen.add(event.id);
    merged.push(event);
  }
  return merged.sort((a, b) => (b.at ?? 0) - (a.at ?? 0) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}
