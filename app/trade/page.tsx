import type { Metadata } from "next";
import { BaseTokenMarket } from "@/components/base-token-market";

export const metadata: Metadata = {
  title: "Token market",
  description: "Discover Base assets and swap supported tokens directly from your wallet.",
};

export default function TradePage() {
  return (
    <main>
      <section className="border-b border-line">
        <div className="wrap flex flex-col items-center py-14 text-center sm:py-16">
          <p className="eyebrow">Base token market</p>
          <h1 className="mt-4 max-w-[760px] text-balance text-[38px] leading-[1.04] sm:text-[54px]">Move between assets.</h1>
          <p className="mt-4 max-w-[560px] text-[13px] leading-7 text-mute">Discover Base tokens, compare available liquidity, and exchange supported assets from your connected wallet.</p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[10px] text-mute"><span className="live-indicator h-1.5 w-1.5 rounded-full bg-paper" /> Base mainnet · Chain 8453</div>
        </div>
      </section>
      <section className="wrap py-10 sm:py-14">
        <BaseTokenMarket />
      </section>
    </main>
  );
}
