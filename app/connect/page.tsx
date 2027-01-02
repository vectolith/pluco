import { pageMetadata, SITE_ORIGIN } from "@/lib/seo";
import { PageHero } from "@/components/layout/page-hero";
import { Button } from "@/components/ui/button";
import { WalletHub } from "@/components/account/wallet-hub";
import { AccountSettings } from "@/components/account/account-settings";
import { ProfileInfo } from "@/components/account/profile-info";

export const metadata = pageMetadata({
  title: "Log in, sign up and wallet",
  description: "Log in or sign up with email, Google or passkey — your EVM Wallet is created for you — or connect Coinbase Wallet, MetaMask or WalletConnect.",
  path: "/connect/",
  noindex: true,
});

export default function ConnectPage() {
  return (
    <main>
      <PageHero
        eyebrow="Wallet access"
        title="Your EVM Wallet. Your collection."
        body="Continue with email and a self-custodial EVM Wallet is created for you — one wallet that works on the EVM chains PLUCO supports and holds Bitcoin too, synced across devices — or connect Coinbase Wallet, MetaMask, or any wallet app."
      />
      <section className="wrap grid min-w-0 gap-12 py-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <div className="grid min-w-0 content-start gap-8">
          <WalletHub />
          <section id="profile-info" aria-label="Update profile info" className="card w-full min-w-0 scroll-mt-24 overflow-hidden rounded-2xl p-4 sm:p-7">
            <ProfileInfo />
          </section>
          <section id="account-settings" aria-label="Account settings" className="card w-full min-w-0 scroll-mt-24 overflow-hidden rounded-2xl p-4 sm:p-7">
            <AccountSettings />
          </section>
        </div>
        <div className="min-w-0">
          <div className="border-t border-line">
            {[
              ["Continue with email, Google or passkey", "Sign-up creates your EVM Wallet automatically. The same wallet syncs across your devices, like OpenSea."],
              ["Or connect a wallet app", "Coinbase Wallet and MetaMask connect directly; WalletConnect pairs Bitget, Trust, Rainbow and other wallet apps."],
              ["Import safely", "If you have a recovery phrase or private key, import it inside your wallet app. PLUCO never receives or stores it."],
              ["Fund with a supported chain's token or BTC", "PLUCO does not sell crypto and the account wallet has no built-in buy feature. Buy on an exchange or in another wallet app you control, then send a token on the exact EVM chain PLUCO supports to your EVM Wallet address, or BTC to the wallet's Bitcoin address. Start with a small test amount."],
              ["Collect on Base", "PLUCO purchases and seller payments settle on Base. Check the network and transaction details in your wallet before approving."],
              ["One account for collecting and creating", "Your wallet is your PLUCO account. The same account collects and creates at will — launch, mint, sell and use Creator Studio with no separate signup, no role and no approval step. Browsing needs no sign-in; buying, selling and creating ask for a wallet sign-in so the transaction can be signed."],
              ["Check the domain first", `The official PLUCO site is ${SITE_ORIGIN.replace("https://", "")}. Lookalike domains are a common scam: check the address bar before connecting or signing, and never enter a seed phrase on any website — PLUCO will never ask for one.`],
            ].map(([title, body], index) => (
              <div key={title} className="grid grid-cols-[36px_minmax(0,1fr)] gap-4 border-b border-line py-5">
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
