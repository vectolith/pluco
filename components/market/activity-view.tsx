"use client";

import { useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import { ActivityTable } from "./activity-table";
import { Segmented } from "./toolbar";
import { useCatalog } from "@/lib/market/use-catalog";
import { ActivityEvent } from "@/lib/market/types";

type KindFilter = "all" | ActivityEvent["kind"];

export function ActivityView() {
  const { loading, catalog, error } = useCatalog();
  const [kind, setKind] = useState<KindFilter>("all");
  const [visible, setVisible] = useState(40);

  const events = catalog?.activity ?? [];
  const filtered = useMemo(() => (kind === "all" ? events : events.filter((event) => event.kind === kind)), [events, kind]);

  if (loading) {
    return <div className="flex items-center gap-3 text-[13px] text-faint"><Loader2 size={14} className="animate-spin" /> Reading activity…</div>;
  }

  return (
    <div>
      <Segmented<KindFilter>
        label="Event type"
        value={kind}
        onChange={setKind}
        options={[
          { key: "all", label: "All", count: events.length },
          { key: "list", label: "Listings", count: events.filter((e) => e.kind === "list").length },
              { key: "sale", label: "Sales", count: events.filter((e) => e.kind === "sale").length },
              { key: "offer", label: "Offers", count: events.filter((e) => e.kind === "offer").length },
        ]}
      />

      {error ? <p className="mt-4 border border-line bg-surface px-4 py-3 text-[12.5px] text-gold">{error}</p> : null}

      <div className="mt-4">
        <ActivityTable events={filtered.slice(0, visible)} empty="No events of this type yet." />
      </div>

      {visible < filtered.length ? (
        <div className="mt-6 flex justify-center">
          <button type="button" onClick={() => setVisible(visible + 40)} className="btn btn-secondary text-[12px]">
            Load more
          </button>
        </div>
      ) : null}

      <p className="mt-6 text-[11px] leading-5 text-faint">
        Chain rows come from the marketplace listing index. Timestamps are not stored by the V1 contract, so those rows show a dash rather than a guessed time. Sales appear once a purchase is indexed.
      </p>
    </div>
  );
}
