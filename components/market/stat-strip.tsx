import { compact, ethLabel } from "@/lib/market/format";
import { CollectionSummary } from "@/lib/market/types";

export function StatStrip({ collection }: { collection: CollectionSummary }) {
  const stats = [
    { label: "Floor", value: ethLabel(collection.floorEth) },
    { label: "Listed", value: compact(collection.listedCount) },
    { label: "Items", value: collection.itemCount === null ? "—" : compact(collection.itemCount) },
    { label: "Owners", value: collection.ownerCount === null ? "—" : compact(collection.ownerCount) },
  ];

  return (
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-line bg-surface px-4 py-3.5">
              <dt className="text-[11px] text-faint">{stat.label}</dt>
              <dd className="num mt-1 text-[18px] font-semibold text-paper">{stat.value}</dd>
            </div>
          ))}
        </dl>
  );
}
