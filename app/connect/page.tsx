import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { Button } from "@/components/button";
import { AuthPanel } from "@/components/auth-panel";
import { WalletHub } from "@/components/wallet-hub";

export const metadata: Metadata = { title: "Wallets and funding" };

export default function ConnectPage() {
  return (
    <main>
      <PageHero
        eyebrow="Wallet access"
        title="Your wallet. Your collection."
        body="Connect an existing wallet, import it securely through its own wallet app, and fund it with ETH on Base to collect NFTs."
      />
      <section className="wrap grid gap-12 py-12 lg:grid-cols-[1.15fr_0.85fr]">
        <WalletHub />
        <div>
          <div className="border-t border-line">
            {[
              ["Connect an existing wallet", "Use an installed browser wallet or WalletConnect to pair a wallet already on your phone."],
              ["Import safely", "If you have a recovery phrase or private key, import it inside your wallet app. PLUCO never receives or stores it."],
              ["Fund with ETH", "Use the wallet panel's Buy/on-ramp option when available, or send ETH to your connected address on Base."],
              ["Collect on Base", "PLUCO purchases and seller payments settle on Base. Check the network and transaction details in your wallet before approving."],
            ].map(([title, body], index) => (
              <div key={title} className="grid grid-cols-[36px_1fr] gap-4 border-b border-line py-5">
                <span className="num pt-1 text-[11px] tracking-[.16em] text-faint">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="text-[15px]">{title}</h3>
                  <p className="mt-1.5 text-[12px] leading-6 text-mute">{body}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button href="/explore" variant="secondary">Explore NFTs</Button>
            <Button href="/protocol" variant="ghost">How PLUCO works</Button>
          </div>
        </div>
      </section>
    </main>
  );
}
