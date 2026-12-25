"use client";

import { type AppKit } from "@reown/appkit";
import { createAppKit } from "@reown/appkit/react";
import { EthersAdapter } from "@reown/appkit-adapter-ethers";
import { base } from "@reown/appkit/networks";
import type { InjectedProvider } from "./injected-wallet";
import { currentHostedSession, requestHostedSession, type HostedWallet } from "./hosted-session";

let appKit: AppKit | null = null;

export function getHostedWallet(projectId: string): AppKit {
  if (!projectId) throw new Error("WalletConnect and hosted login are not configured.");
  if (!appKit) {
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
    appKit = createAppKit({
      adapters: [new EthersAdapter()],
      networks: [base],
      defaultNetwork: base,
      metadata: {
        name: "PLUCO",
        description: "Discover, collect and trade digital art on Base.",
        // Reown domain verification expects the origin, not a GitHub Pages path.
        url: window.location.origin,
        icons: [window.location.origin + basePath + "/brand/pluco-wordmark-white.png"],
      },
      projectId,
      allWallets: "SHOW",
      themeMode: "dark",
      features: {
        analytics: false,
        email: true,
        emailShowWallets: true,
        socials: ["google", "x", "github", "discord", "apple", "facebook", "farcaster"],
        swaps: false,
        onramp: true,
      },
    });
  }
  return appKit;
}

function hostedAdapter(app: AppKit): HostedWallet {
  return {
    getAccount: () => app.getAccount("eip155") ?? {},
    getProvider: () => app.getWalletProvider() as InjectedProvider | undefined,
    subscribeAccount: (listener) => app.subscribeAccount(listener, "eip155"),
    subscribeOpen: (listener) => app.subscribeState((state) => listener(Boolean(state.open))),
    open: async () => {
      // Buy Crypto is an action inside the connected-account modal, not a separate OnRamp view.
      await app.open();
    },
  };
}

export function hostedSession(app: AppKit) {
  return currentHostedSession(hostedAdapter(app));
}

export async function openWalletModal(projectId: string) {
  await getHostedWallet(projectId).open();
}

export function connectHostedWallet(projectId: string) {
  return requestHostedSession(hostedAdapter(getHostedWallet(projectId)));
}
