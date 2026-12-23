"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import { ActivityTable } from "./activity-table";
import { Segmented } from "./toolbar";
import { readMarketActivity, MarketActivityPage } from "@/lib/market/activity";
import { ActivityEvent } from "@/lib/market/types";

type KindFilter = "all" | ActivityEvent["kind"];

export function ActivityView() {
  const [page, setPage] = useState<MarketActivityPage | null>(null);
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [olderLoading, setOlderLoading] = useState(false);
  const [error, setError] = useState("");
  const [kind, setKind] = useState<KindFilter>("all");
  const [visible, setVisible] = useState(40);

  useEffect(() => {
    let live = true;
    void readMarketActivity().then((result) => {
      if (!live) return;
      setPage(result);
      setEvents(result.events);
      setError("");
    }).catch((cause: unknown) => {
      if (live) setError(cause instanceof Error ? cause.message : "Could not read marketplace events from Base.");
    }).finally(() => {
      if (live) setLoading(false);
    });
    return () => { live = false; };
  }, []);

  const filtered = useMemo(
    () => kind === "all" ? events : events.filter((event) => event.kind === kind),
    [events, kind]
  );

  async function loadOlder() {
    if (!page || page.fromBlock <= page.deploymentBlock) return;
    setOlderLoading(true);
    setError("");
    try {
      const older = await readMarketActivity(page.fromBlock - 1);
      setEvents((current) => [...current, ...older.events].sort((a, b) => (b.at ?? 0) - (a.at ?? 0)));
      setPage({ ...older, toBlock: page.toBlock });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load older marketplace events.");
    } finally {
      setOlderLoading(false);
    }
  }

  if (loading) {
    return <div className="flex items-center gap-3 text-[13px] text-faint"><Loader2 size={14} className="animate-spin" /> Reading marketplace events from Base…</div>;
  }

  return (
    <div>
      {page ? <p className="mb-4 text-[11px] text-faint">Verified marketplace deployment · blocks {page.fromBlock.toLocaleString()}–{page.toBlock.toLocaleString()} · {events.length.toLocaleString()} events loaded</p> : null}
      {error ? <p role="alert" className="mb-4 border border-line bg-surface px-4 py-3 text-[12.5px] text-body">{error}</p> : null}
      <Segmented<KindFilter>
        label="Event type"
        value={kind}
        onChange={setKind}
        options={[
          { key: "all", label: "All", count: events.length },
          { key: "list", label: "Listings", count: events.filter((event) => event.kind === "list").length },
          { key: "update", label: "Price updates", count: events.filter((event) => event.kind === "update").length },
          { key: "sale", label: "Sales", count: events.filter((event) => event.kind === "sale").length },
          { key: "cancel", label: "Delisted", count: events.filter((event) => event.kind === "cancel").length },
        ]}
      />
      <div className="mt-4">
        <ActivityTable events={filtered.slice(0, visible)} empty="No matching marketplace events were found in the loaded Base block range." />
      </div>
      {visible < filtered.length ? (
        <div className="mt-6 flex justify-center">
          <button type="button" onClick={() => setVisible((value) => value + 40)} className="btn btn-secondary text-[12px]">Load more</button>
        </div>
      ) : null}
      {page && page.fromBlock > page.deploymentBlock ? (
        <div className="mt-6 flex justify-center">
          <button type="button" disabled={olderLoading} onClick={() => void loadOlder()} className="btn btn-secondary text-[12px] disabled:opacity-50">{olderLoading ? "Reading older events…" : "Load older events"}</button>
        </div>
      ) : null}
      <p className="mt-6 text-[11px] leading-5 text-faint">Events are decoded from the deployed V1 marketplace contract on Base. Prices and timestamps come from event logs and their mined blocks. The feed does not synthesize sales or treat current listings as historical events.</p>
    </div>
  );
}
