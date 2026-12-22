"use client";

import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { useWallet } from "./wallet-provider";
import { WalletButtons } from "./wallet-buttons";
import { Logo } from "./logo";

/**
 * Account gate: PLUCO is only usable with an account. A visitor who has not
 * signed in (connected a wallet, or a Reown email/social wallet) sees the
 * sign-in screen instead of the application. The session is restored from the
 * wallet provider, so a short splash avoids flashing the gate for returning
 * accounts. This is a client-side gate on a static export.
 */
export function AccountGate({ children }: { children: React.ReactNode }) {
  const { account, error, connecting } = useWallet();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 900);
    return () => window.clearTimeout(timer);
  }, []);

  if (account) return <>{children}</>;

  if (!ready) {
    return (
      <div className="grid min-h-screen place-items-center bg-ink text-paper">
        <p className="eyebrow">Checking account…</p>
      </div>
    );
  }

  return (
    <main className="grid min-h-screen place-items-center bg-ink px-5 py-16 text-paper">
      <div className="w-full max-w-[420px]">
        <div className="flex justify-center">
          <Logo />
        </div>
        <div className="mt-10 border border-line bg-surface p-8 sm:p-10">
          <p className="eyebrow flex items-center gap-2">
            <Lock size={12} strokeWidth={1.75} /> Account required
          </p>
          <h1 className="mt-4 text-[28px] leading-[1.15]">Sign in to PLUCO.</h1>
          <p className="mt-3 text-[13px] leading-6 text-mute">
            PLUCO is account gated. Connect a wallet, or sign in with email or a
            social account, to enter the marketplace.
          </p>
          <WalletButtons className="mt-7" />
          {connecting && (
            <p role="status" className="mt-4 text-[12px] leading-6 text-mute">
              Waiting for sign-in…
            </p>
          )}
          {error && !connecting && (
            <p role="alert" className="mt-4 text-[12px] leading-6 text-gold">
              {error}
            </p>
          )}
          <p className="mt-6 border-t border-line pt-5 text-[12px] leading-6 text-faint">
            Your account is the wallet or email wallet you sign in with. PLUCO
            does not store a separate password.
          </p>
        </div>
      </div>
    </main>
  );
}
