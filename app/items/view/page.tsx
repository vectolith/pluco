import type { Metadata } from "next";
import { Suspense } from "react";
import { ItemDetail } from "@/components/market/item-detail";

export const metadata: Metadata = { title: "Item" };

export default function ItemPage() {
  return (
    <main>
      <section className="px-5 py-8 sm:px-6">
        <div className="mx-auto max-w-[1180px]">
          <Suspense fallback={<p className="text-[13px] text-faint">Loading item…</p>}>
            <ItemDetail />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
