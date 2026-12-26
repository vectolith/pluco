import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className="hero-aurora pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="grid-noise pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
      <div className="wrap relative flex flex-col items-center pb-20 pt-24 text-center sm:pb-28 sm:pt-32 lg:pb-32 lg:pt-36">
        <p className="rise glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11.5px] font-medium text-body">
          <span className="live-dot" aria-hidden="true" /> Live on Base mainnet
        </p>

        <h1 className="rise rise-1 mt-6 max-w-[960px] text-balance text-[44px] font-semibold leading-[0.98] tracking-[-0.055em] sm:text-[68px] lg:text-[84px]">
          Your art deserves
          <br className="hidden sm:block" /> its own <span className="text-shine">market</span>.
        </h1>

        <p className="rise rise-2 mt-6 max-w-[600px] text-balance text-[15px] leading-7 text-body sm:text-[17px]">
          PLUCO is where independent creators launch a collection, mint up to 200 pieces and earn
          royalties on every resale — onchain, on Base, without asking anyone for permission.
        </p>

        <div className="rise rise-3 mt-9 flex flex-col items-center gap-3 sm:flex-row">
          <Link href="/mint" className="btn btn-light h-12 px-6 text-[14px]">
            Start a collection <ArrowRight size={15} />
          </Link>
          <Link href="/explore" className="btn-secondary h-12 px-6 text-[14px]">
            Explore the market
          </Link>
        </div>

        <p className="rise rise-4 mt-6 text-[12px] text-faint">
          Sign up with email and a device wallet is created for you — or connect MetaMask, Coinbase
          Wallet or any wallet.
        </p>
      </div>
    </section>
  );
}
