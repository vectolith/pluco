import { WalletPanel } from "@/components/wallet-panel";
import { EmbeddedWalletSetup } from "@/components/embedded-wallet-setup";

export const metadata = { title: "Portfolio" };

export default function AppPortfolio() {
  return (
    <main className="max-w-[620px]">
      <p className="text-[11px] uppercase tracking-[.28em] text-faint">Portfolio</p>
      <div className="mt-8 grid gap-8">
        <WalletPanel />
        <EmbeddedWalletSetup />
      </div>
    </main>
  );
}
