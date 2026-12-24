import Link from "next/link";
import { Reveal } from "@/components/reveal";
import { Hero } from "@/components/hero";
import { TrendingStrip } from "@/components/market/trending-strip";
import { HomeShowcase } from "@/components/home-showcase";

const steps = [
  {
    n: "01",
    title: "Create your account",
    copy: "Sign up with email and password to enter PLUCO. Your PLUCO account and your crypto wallet are separate.",
  },
  {
    n: "02",
    title: "Connect your wallet",
    copy: "Connect a wallet you control, scan a WalletConnect QR code, or choose a supported hosted wallet. PLUCO never asks for your recovery phrase.",
  },
  {
    n: "03",
    title: "Discover and trade",
    copy: "Browse collections, mint artwork, or list pieces you own. Purchases and seller payments settle on Base in ETH.",
  },
];

const fees = [
  ["Mint a piece", "Free — gas only", "Paid to the network, not to VECTOLITH"],
  ["Primary sale", "2.5%", "Deducted from the sale, paid in ETH"],
  ["Resale royalty", "Set per collection", "Goes to the artist on every resale"],
];

const reasons = [
  {
    k: "01",
    t: "Cheap to use",
    d: "Transactions on Base cost cents, so listing and selling stays practical for work priced in small amounts.",
  },
  {
    k: "02",
    t: "Settles in ETH",
    d: "Prices, fees and payouts are native ETH. No wrapped token, no platform credit to withdraw.",
  },
  {
    k: "03",
    t: "Portable ownership",
    d: "Your collectible is recorded on Base and can be viewed with compatible wallets and services.",
  },
];

export default function HomePage() {
  return (
    <main>
      <Hero />

      <TrendingStrip />

      <HomeShowcase />

      <section className="border-y border-line bg-surface/50">
        <div className="wrap py-16 lg:py-20">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="eyebrow">Get started</p>
                <h2 className="mt-3 max-w-[520px] text-[28px] leading-[1.1] sm:text-[34px]">
                  Create and sell your work.
                </h2>
              </div>
              <p className="max-w-[340px] text-[13px] leading-6 text-mute">
                A straightforward place to discover art, collect pieces, and sell work you own.
              </p>
            </div>
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {steps.map((s) => (
              <div key={s.n} className="card rounded-2xl p-6">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-accent to-accent-2 text-[12px] font-semibold text-white">
                  {s.n}
                </span>
                <h3 className="mt-5 text-[19px]">{s.title}</h3>
                <p className="mt-2 text-[13px] leading-6 text-mute">{s.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap grid gap-14 py-16 lg:grid-cols-[0.8fr_1.2fr] lg:py-20">
        <Reveal>
          <p className="eyebrow">Economics</p>
          <h2 className="mt-3 text-[28px] leading-[1.1] sm:text-[34px]">
            Clear pricing,
            <br />
            stated up front.
          </h2>
          <p className="mt-5 max-w-[340px] text-[13px] leading-6 text-mute">
            Every fee is native ETH on Base, paid out directly to the treasury address. No platform
            balance, no withdrawal step.
          </p>
          <div className="mt-8">
            <Link href="/about" className="btn-secondary h-11">About PLUCO</Link>
          </div>
        </Reveal>
        <Reveal>
          <div className="card rounded-2xl px-5">
            {fees.map(([label, value, note]) => (
              <div
                key={label}
                className="grid grid-cols-1 gap-1 border-b border-line py-5 last:border-0 sm:grid-cols-[1fr_170px]"
              >
                <div>
                  <p className="text-[14px] font-medium">{label}</p>
                  <p className="mt-1 text-[12px] text-faint">{note}</p>
                </div>
                <p className="num text-[14px] font-semibold text-paper sm:text-right">{value}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="border-y border-line bg-surface/50">
        <div className="wrap py-16 lg:py-20">
          <p className="eyebrow">Why Base</p>
          <h2 className="mt-3 max-w-[560px] text-[28px] leading-[1.12] sm:text-[34px]">
            A network people already use.
          </h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {reasons.map((r) => (
              <div key={r.k} className="card rounded-2xl p-6">
                <span className="text-[11px] font-semibold tracking-[.18em] text-accent-2">{r.k}</span>
                <h3 className="mt-4 text-[17px]">{r.t}</h3>
                <p className="mt-2 text-[13px] leading-6 text-mute">{r.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap py-16 lg:py-20">
        <div className="relative overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-[#12233d] via-[#1a1a2e] to-[#2a1a3d] px-8 py-12 sm:px-12">
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-accent/30 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-[#7b61ff]/25 blur-[100px]" />
          <div className="relative flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-[26px] leading-[1.15] text-white sm:text-[32px]">
                Open to everyone.
                <br />
                Made for creators and collectors.
              </h2>
              <p className="mt-3 max-w-[420px] text-[13px] leading-6 text-white/70">
                No gatekeeper and no application form. Creators can bring a collection to PLUCO and collectors can discover it.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/connect" className="btn h-11">Connect a wallet</Link>
              <Link href="/mint" className="h-11 inline-flex items-center rounded-full border border-white/20 bg-white/10 px-5 text-[13px] font-semibold text-white backdrop-blur transition hover:bg-white/20">
                Mint a piece
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
