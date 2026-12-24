import Link from "next/link";
import { ArrowUpRight, BookOpen, CircleHelp, Compass, Gem, ShieldCheck, Wallet } from "lucide-react";

const guides = [
  {
    icon: Compass,
    title: "Getting started",
    description: "Find your way around PLUCO and discover artwork and collections.",
    links: [["Explore the marketplace", "/explore"], ["Browse collections", "/collections"], ["Marketplace activity", "/activity"]],
  },
  {
    icon: Gem,
    title: "Collecting artwork",
    description: "Learn how to view an artwork, make a purchase, and manage what you own.",
    links: [["Explore artwork", "/explore"], ["Your portfolio", "/profile/view"]],
  },
  {
    icon: BookOpen,
    title: "Creating and selling",
    description: "Prepare a collection, create pieces, and make your work available to collectors.",
    links: [["Create a collection", "/launch"], ["Mint a piece", "/mint"], ["Manage listings", "/sell"]],
  },
  {
    icon: Wallet,
    title: "Wallets and payments",
    description: "Connect a wallet, understand transaction prompts, and keep control of your assets.",
    links: [["Connect a wallet", "/connect"], ["Marketplace fees", "/protocol"]],
  },
  {
    icon: ShieldCheck,
    title: "Ownership and safety",
    description: "Understand onchain ownership, creator information, and safe marketplace use.",
    links: [["Verification", "/verification"], ["Terms and policies", "/legal"]],
  },
  {
    icon: CircleHelp,
    title: "Help and support",
    description: "Find answers to common questions or get in touch with the PLUCO team.",
    links: [["Frequently asked questions", "#faq"], ["Contact support", "/contact"]],
  },
];

const faqs = [
  ["What is PLUCO?", "PLUCO brings together a digital art marketplace and a Base token market, so people can discover, collect, create, sell, and swap supported assets."],
  ["Do I need a wallet?", "You can browse the marketplace without connecting a wallet. A compatible wallet is needed when you want to make onchain transactions or manage assets."],
  ["Can I swap Base tokens on PLUCO?", "Yes. The token market requests executable quotes for supported Base token pairs. Availability depends on liquidity and routing support. Review the minimum received amount, fees, slippage, and exact wallet transaction before signing. Base gas is paid in ETH. Unverified tokens may be risky."],
  ["How do I buy a piece?", "Open an available listing, review the artwork and price, connect your wallet, and confirm the purchase in your wallet. Always review the transaction details before approving."],
  ["How do I create and sell artwork?", "Start by creating a collection, then mint a piece and list it for sale. Your wallet will ask you to approve the relevant onchain actions."],
  ["Where is my artwork stored?", "Artwork media and token ownership are separate. The token records ownership onchain, while the media is served from the storage location associated with the artwork. Availability can depend on that storage provider."],
  ["Can PLUCO reverse a blockchain transaction?", "No. Confirmed blockchain transactions generally cannot be reversed by PLUCO. Check the recipient, item, price, and network before confirming."],
];

export default function DocsPage() {
  return (
    <main>
      <section className="border-b border-line">
        <div className="wrap flex flex-col items-center py-14 text-center sm:py-18">
          <p className="eyebrow">PLUCO help centre</p>
          <h1 className="mt-4 max-w-[760px] text-balance text-[38px] leading-[1.04] sm:text-[54px]">Everything you need to know.</h1>
          <p className="mt-4 max-w-[540px] text-[14px] leading-7 text-mute">Straightforward guidance for discovering, collecting, creating, and selling on PLUCO.</p>
        </div>
      </section>

      <section className="wrap py-12 sm:py-16">
        <div className="mx-auto grid max-w-[1080px] gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {guides.map(({ icon: Icon, title, description, links }) => (
            <article key={title} className="rounded-2xl border border-line bg-surface p-6 transition hover:border-line-strong">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface-2">
                <Icon size={18} strokeWidth={1.7} />
              </div>
              <h2 className="mt-5 text-[19px]">{title}</h2>
              <p className="mt-2 min-h-[48px] text-[13px] leading-6 text-mute">{description}</p>
              <div className="mt-5 flex flex-col items-start gap-3">
                {links.map(([label, href]) => (
                  <Link key={label} href={href} className="inline-flex items-center gap-1.5 text-[13px] font-medium text-paper hover:underline">
                    {label} <ArrowUpRight size={13} />
                  </Link>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="faq" className="border-t border-line bg-surface/35">
        <div className="wrap max-w-[820px] py-14 sm:py-16">
          <div className="text-center">
            <p className="eyebrow">Common questions</p>
            <h2 className="mt-3 text-[28px] sm:text-[36px]">Frequently asked questions</h2>
          </div>
          <div className="mt-8 divide-y divide-line border-y border-line">
            {faqs.map(([question, answer]) => (
              <details key={question} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-left text-[14px] font-medium text-paper">
                  {question}
                  <span className="text-[20px] font-normal text-mute transition group-open:rotate-45">+</span>
                </summary>
                <p className="max-w-[680px] pt-3 text-[13px] leading-7 text-mute">{answer}</p>
              </details>
            ))}
          </div>
          <p className="mt-7 text-center text-[13px] text-mute">Still need help? <Link href="/contact" className="text-paper underline underline-offset-4">Contact us</Link>.</p>
        </div>
      </section>
    </main>
  );
}
