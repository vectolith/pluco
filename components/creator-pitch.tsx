import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Coins,
  Gem,
  Layers,
  ShieldCheck,
  Wallet,
} from "lucide-react";

const steps = [
  {
    n: "01",
    title: "Create your account",
    body: "Sign up with an email and password. A wallet is created for your device in seconds — or connect the wallet you already use.",
  },
  {
    n: "02",
    title: "Launch your collection",
    body: "Name it, set your royalty and add your first piece. It deploys as your own ERC-721 contract with room for 200 works.",
  },
  {
    n: "03",
    title: "Mint and list",
    body: "Mint pieces as they are ready and list them on the marketplace at the price you choose.",
  },
  {
    n: "04",
    title: "Get paid on every resale",
    body: "Collectors pay in ETH on Base. Your royalty is paid to you automatically each time a piece changes hands.",
  },
];

const features = [
  {
    icon: Coins,
    title: "Royalties built in",
    body: "Earn an EIP-2981 royalty on every resale. You set the rate at launch, up to 20%.",
  },
  {
    icon: Layers,
    title: "Up to 200 pieces",
    body: "Every collection holds 200 numbered works — 1 to 200 — with the first minted to you at launch.",
  },
  {
    icon: BadgeCheck,
    title: "Your contract, your name",
    body: "Each collection is its own onchain contract owned by you and registered as yours.",
  },
  {
    icon: Gem,
    title: "No listing fees",
    body: "Launching and listing carry no PLUCO fee — just Base network gas, usually cents. A 2.5% fee applies only when a piece sells.",
  },
  {
    icon: ShieldCheck,
    title: "Built on Base",
    body: "Mainnet speed and fees: transactions settle in seconds for a fraction of a cent.",
  },
  {
    icon: Wallet,
    title: "A wallet included",
    body: "No extension required. Email sign-up creates a device wallet you unlock with your passphrase — or bring MetaMask, Coinbase Wallet or any wallet.",
  },
];

const faqs = [
  {
    q: "What does it cost to launch a collection?",
    a: "No PLUCO fee to create or register a collection, and no fee to list a piece. You only pay Base network gas, which is typically cents. A 2.5% marketplace fee is taken from the sale price when a piece sells.",
  },
  {
    q: "How do royalties work?",
    a: "Every collection carries an EIP-2981 royalty set by its creator. When a piece is resold on the PLUCO marketplace, your royalty is paid to you automatically out of the sale. The reference collection ships with a 7.5% default — you choose your own at launch.",
  },
  {
    q: "Do I need a crypto wallet?",
    a: "No. Signing up with an email creates a device wallet protected by a passphrase you choose. You can also connect MetaMask, Coinbase Wallet, Rabby or any browser wallet.",
  },
  {
    q: "How many pieces can one collection hold?",
    a: "Up to 200, numbered 1 through 200. The first piece is minted to you when the collection is created, and you can mint more whenever the work is ready.",
  },
  {
    q: "Which chain is PLUCO on?",
    a: "Base mainnet. Gas is paid in ETH, and prices and sales are denominated in ETH on Base.",
  },
  {
    q: "How do collectors pay?",
    a: "With ETH on Base through the marketplace. The sale price settles onchain: the seller, the creator's royalty and the protocol fee are accounted for in the same transaction.",
  },
];

export function CreatorSteps({ showMore = true }: { showMore?: boolean }) {
  return (
    <section className="section-pad border-t border-line">
      <div className="wrap">
        <div className="mx-auto max-w-[640px] text-center">
          <p className="eyebrow">For creators</p>
          <h2 className="mt-4 text-balance text-[32px] leading-[1.05] sm:text-[46px]">
            From first upload to first sale in four steps.
          </h2>
          <p className="mt-4 text-[14px] leading-7 text-mute">
            No applications, no invites, no gatekeepers. Bring your work and open your collection.
          </p>
        </div>

        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <li key={step.n} className="lift card flex flex-col p-6">
              <span className="step-num">{step.n}</span>
              <h3 className="mt-4 text-[19px] leading-tight">{step.title}</h3>
              <p className="mt-2.5 text-[13px] leading-6 text-mute">{step.body}</p>
            </li>
          ))}
        </ol>

        {showMore ? (
          <div className="mt-9 flex justify-center">
            <Link href="/creators" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-paper hover:underline">
              More for creators <ArrowRight size={14} />
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function CreatorFeatures() {
  return (
    <section className="section-pad border-t border-line">
      <div className="wrap">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:items-start">
          <div className="lg:sticky lg:top-24">
            <p className="eyebrow">Why PLUCO</p>
            <h2 className="mt-4 text-balance text-[32px] leading-[1.05] sm:text-[44px]">
              Built for the artist, not the gatekeeper.
            </h2>
            <p className="mt-4 max-w-[380px] text-[14px] leading-7 text-mute">
              Everything a creator needs to publish, sell and keep earning on their own terms — and
              nothing that gets in the way.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {features.map(({ icon: Icon, title, body }) => (
              <div key={title} className="lift card p-5">
                <span className="glass grid h-9 w-9 place-items-center rounded-full text-paper">
                  <Icon size={15} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-[16px] leading-tight">{title}</h3>
                <p className="mt-2 text-[13px] leading-6 text-mute">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CreatorFaq() {
  return (
    <section className="section-pad border-t border-line">
      <div className="wrap">
        <div className="mx-auto max-w-[760px]">
          <div className="text-center">
            <p className="eyebrow">Questions</p>
            <h2 className="mt-4 text-balance text-[32px] leading-[1.05] sm:text-[42px]">
              Good to know before you launch.
            </h2>
          </div>
          <div className="mt-10 grid gap-3">
            {faqs.map((faq) => (
              <details key={faq.q} className="faq-item card px-5 py-4 sm:px-6">
                <summary className="flex items-center gap-4 text-[15px] font-medium text-paper">
                  {faq.q}
                </summary>
                <p className="mt-3 max-w-[620px] text-[13px] leading-6 text-mute">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CreatorCta() {
  return (
    <section className="relative overflow-hidden border-t border-line">
      <div className="hero-aurora pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="grid-noise pointer-events-none absolute inset-0 opacity-20" aria-hidden="true" />
      <div className="wrap relative flex flex-col items-center py-20 text-center sm:py-28">
        <p className="eyebrow">Make it yours</p>
        <h2 className="mt-4 max-w-[680px] text-balance text-[34px] leading-[1.04] sm:text-[52px]">
          The next piece someone falls for could be yours.
        </h2>
        <p className="mt-4 max-w-[480px] text-[14px] leading-7 text-mute">
          Create an account, open your collection and put your work in front of collectors on Base.
        </p>
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
          <Link href="/mint" className="btn btn-light h-12 px-6 text-[14px]">
            Start a collection <ArrowRight size={15} />
          </Link>
          <Link href="/explore" className="btn-secondary h-12 px-6 text-[14px]">
            Explore the market
          </Link>
        </div>
      </div>
    </section>
  );
}
