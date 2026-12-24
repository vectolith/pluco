import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Legal" };

const sections = [
  {
    h: "Software, as is",
    p: "PLUCO is software. The contracts and this interface are provided as is, without warranty. You are responsible for the wallets and transactions you sign.",
  },
  {
    h: "Fees",
    p: "The deployed marketplace currently charges 2.5% on secondary sales, with a 5% contract cap. The deployed reference collection currently routes 2.5% of each primary mint to the treasury; newly launched collections set their own mint fee at deployment, capped at 10%. Listing has no protocol fee. Collection royalties are separate and controlled by each collection contract. Rates can change within the applicable contract limits. Base network gas is paid separately.",
  },
  {
    h: "No custody",
    p: "PLUCO does not custody your tokens. Marketplace sale proceeds are credited onchain to the seller, royalty receiver and treasury for withdrawal.",
  },
  {
    h: "Content",
    p: "Artists are responsible for the work they register and for the rights to it. The registry is permissionless; it does not screen or endorse what is listed.",
  },
  {
    h: "Contact",
    p: "Questions, bugs and take-down requests go through the project repository on GitHub.",
  },
];

export default function LegalPage() {
  return (
    <main>
      <PageHero
        eyebrow="Legal"
        title="The fine print, plainly."
        body="A short summary of PLUCO's current fee model and user responsibilities."
      />
      <section className="wrap grid gap-16 py-16 lg:grid-cols-[0.6fr_1.4fr]">
        <div>
          <p className="eyebrow">Terms</p>
          <p className="mt-4 max-w-[260px] text-[13px] leading-6 text-mute">
            Five points. No longer than it needs to be.
          </p>
        </div>
        <div className="border-t border-line">
          {sections.map((s, i) => (
            <div
              key={s.h}
              className="grid grid-cols-[48px_1fr] gap-4 border-b border-line py-6"
            >
              <span className="num text-[11px] tracking-[.18em] text-faint">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h2 className="text-[16px]">{s.h}</h2>
                <p className="mt-1.5 max-w-[560px] text-[13px] leading-6 text-mute">{s.p}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
