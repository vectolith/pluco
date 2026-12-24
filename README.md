# PLUCO Network — Digital Art Marketplace on Base

[![Build check](https://github.com/vectolith/pluco-network/actions/workflows/build.yml/badge.svg?branch=main)](https://github.com/vectolith/pluco-network/actions/workflows/build.yml)
[![Deploy](https://github.com/vectolith/pluco-network/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/vectolith/pluco-network/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

**Public hosting:** Cloudflare Pages is the primary host at [pluco.pages.dev](https://pluco.pages.dev/); GitHub Pages remains available as a fallback at [vectolith.github.io/pluco-network](https://vectolith.github.io/pluco-network/). See [hosting and deployment configuration](docs/hosting.md). The GitHub Pages smoke test checks static routes/assets and Supabase Auth endpoints; it does not simulate a real user session or submit a wallet transaction.

PLUCO is a consumer-facing art marketplace on Base. Creators can bring collections and mint work; collectors can discover pieces, connect a wallet, and buy directly. This repository contains the product experience, built with Next.js 16 (App Router), React 19, Tailwind CSS 4 and Framer Motion, exported as a fully static site. PLUCO is an end-user destination for discovering, collecting, creating and trading digital art. It is not a developer tool, developer platform, SDK, API product or integration service.

PLUCO Network is a Vectolith product and a standalone protocol and marketplace. It owns its website, smart contracts, deployment configuration, treasury and registry controls, and release lifecycle. It does not require VaultETH, Velnor, Blud, Models by Vectolith or any other Vectolith product. Wallet connections and marketplace integrations remain optional and use supported external standards.

## Base contract configuration — chain-state and runtime-bytecode verification passed; source review pending

The site configuration targets Base mainnet (chain ID 8453) and currently contains
these contract addresses:

| Contract | Configured address |
| --- | --- |
| VectolithRegistry | `0x9218b355bb2e69a0f53e072c697e74e1ad63f9ff` |
| VectolithOriginals | `0x1f49c091da217f73493a5b517f490865dbabe15d` |
| VectolithMarketplace | `0x0bbdc74bd7144a32f29196753fd7727995df8e3c` |

The repository includes a deployment manifest at
`contracts/art/deployments/base.json`. It records Base mainnet (chain ID 8453),
the same three addresses shown above, an owner/treasury/royalty receiver, and
transaction hashes for deployment, registration, minting, listing, purchase and
withdrawal. The manifest is repository-supplied evidence. The Foundry CI workflow now independently checks all eight transaction receipts, verifies the three expected contract addresses and non-empty deployed bytecode, and reads current owner/treasury roles, marketplace registry, fee settings, supply, mint price, active registration and EIP-2981 royalty state from the public Base RPC. See [the passing contract verification run](https://github.com/vectolith/pluco-network/actions/runs/51562070187).

The earlier reference to `contracts/deployments/base.json` was a path error;
the actual manifest is under `contracts/art/deployments/base.json`. The current
status is **deployment declared; chain state and normalized executable runtime
matching passed on workflow run 51562070187**. That workflow checked all eight
manifest transaction receipts, expected contract addresses, owner/treasury
state, fees, supply, mint price, active registration, mint/list state and
EIP-2981 royalty configuration. The runtime verifier compares deployed
executable logic with the current Foundry artifacts after excluding compiler
metadata and masking constructor immutables. Explorer verified-source status
and an independent contract security review remain pending.

Before treating the deployment as fully verified, obtain verified-source status from the explorer and complete an independent contract security review. Keep testnet, local-EVM and mainnet evidence distinct.

`public/config.json` currently points the frontend at the configured addresses.
That setting alone does not establish that live contract reads are valid.

## Tests

Foundry tests cover the currently deployed marketplace behavior and the complete unified PLUCO marketplace implementation, including fixed-price listings and escrow-backed offers:

```bash
cd contracts && forge test
```

They cover registration and impersonation rules, the 7.5% royalty and 2.5% fee split,
non-custodial sale re-checks, pull-payment withdrawals, fee caps, and a fuzz test that
the sale split always sums to the price. CI runs the Foundry suite and the public-RPC deployment verification; see
`docs/contracts-ci.md`.

## One PLUCO marketplace

PLUCO is one marketplace product and one unified marketplace codebase. Fixed-price listings, price updates, cancellations, purchases, offers, offer acceptance, expiry, escrow refunds, royalties, protocol fees and withdrawals belong to the same marketplace contract interface. There is no separate offers product or customer-facing V1/V2 split.

The currently configured Base marketplace address is already deployed and immutable. Its bytecode cannot be edited in place. The unified implementation in `contracts/src/PLUCOMarketplace.sol` is the replacement deployment candidate; it must be tested, reviewed, deployed and verified before `public/config.json` is switched to its address. Existing listings and purchases on the configured address remain available during migration. Do not claim the unified offers are live until that deployment and frontend integration are complete.

## Existing deployed marketplace limitations

The currently deployed marketplace is immutable and has two known settlement/control limitations that the unified marketplace implementation addresses. First, V1 does not re-check registry activation during purchase, so a collection delisted after a listing is created may still be purchasable through that existing V1 listing; frontend gallery filtering is not an on-chain settlement control. Second, V1 caps EIP-2981 royalties at the gross sale price and then subtracts the protocol fee independently. If the royalty consumes more than the price remaining after the fee, settlement arithmetic reverts and the sale cannot complete. This boundary is covered by a regression test. The unified implementation reuses the existing collection registry, reserves the protocol fee first, caps royalty against the remainder, checks registry status at purchase time, and safely delivers NFTs. It is not deployed or enabled yet. Buyers should verify collection status and the actual deployed contract before transacting. These are documented limitations, not claims of an independent security audit.

## Product contents

The repository contains PLUCO's consumer website, marketplace experience, wallet connection and funding journeys, collection and artwork experiences, plus the smart contracts that settle marketplace activity on Base. Internal source folders and build tooling exist only to operate and maintain the product; they are not customer-facing products.

## Consumer experience

PLUCO is designed around the actions people come here to take: discover artwork, understand a collection, connect a wallet, mint or list a piece, and complete a purchase. Contract and chain details are available as supporting transparency, not as the primary product experience. PLUCO uses Supabase Auth for email/password accounts; wallet connection is a separate step and does not automatically link or authenticate the wallet.

## Features

- **Light and dark themes** driven by `prefers-color-scheme`, no toggle required and no flash on load
- **Wallet connection** on Base mainnet only (chain 8453): connect a supported wallet, scan a WalletConnect QR code, or use a supported hosted wallet. PLUCO account access uses email/password authentication; connecting a wallet is a separate step.
- **Separate sessions**: the PLUCO email/password account and connected crypto wallet are separate. Connecting a wallet does not sign the user into the PLUCO account.
- **Creator artwork uploads**: upload artwork and generate ERC-721 metadata JSON through Supabase Storage, with account-scoped write policies (one-time storage SQL setup required)
- **Responsive** from 360px to wide desktop, with a single shared content frame across pages
- Consumer pages: collections, creators, marketplace, explore, mint, sell, attribution and trust, activity, community, about, contact and legal. Protocol details are supporting transparency.
- SEO: per-page titles, Open Graph and Twitter metadata, canonical URLs, `sitemap.xml` and `robots.txt`

Wallet connection supports account and network management. The seller and buyer workflows include transaction simulation/preflight, approval and settlement submission, confirmation handling, and transaction-status feedback. These frontend flows do not establish independent security of the deployed contracts; see the deployment and contract review notes above.

PLUCO account sign-in is handled by Supabase Auth using email and password. The account session and wallet session are separate: the current product does not implement verified SIWE sign-in or cryptographic wallet-to-account linking. Reown provides WalletConnect QR and hosted email/social wallet access; those wallet sessions remain dependent on the configured Reown project. Disconnecting an injected wallet clears the local wallet session but does not revoke its site permissions.

## Reown AppKit and wallet funding

PLUCO uses Reown AppKit with the Ethers adapter and Base mainnet (chain ID 8453). The singleton configuration lives in `lib/reown.ts`; it imports `createAppKit` from `@reown/appkit/react`, sets PLUCO metadata, and enables the On-Ramp feature. The AppKit metadata URL is the site origin (not the GitHub Pages subpath), as required for Reown domain verification.

The PLUCO Reown project ID is configured in `public/config.json` and can be overridden at build time with `NEXT_PUBLIC_REOWN_PROJECT_ID`. A Reown project ID is public configuration, not a secret. In the Reown Dashboard, allowlist the deployed site origin `https://vectolith.github.io` and enable the Authentication, Email/Social and Onramps feature toggles for the project. The Reown Starter plan includes Onramps at no cost, subject to its usage limits and provider availability.

To fund a wallet, connect it in the Reown modal, open the connected-account view, select **Buy Crypto**, and choose **ETH on Base (8453)**. The deployed marketplace settles purchases in native ETH. Payment methods, provider fees, limits and availability vary by region and provider. If a user connected a browser-injected wallet outside AppKit, they can connect that same wallet in the Reown modal to use its in-app Buy Crypto flow, or use the wallet app's own purchase flow / transfer ETH to the address.

Existing wallets must be imported inside the user's trusted wallet application before connecting to PLUCO. PLUCO never requests, receives or stores recovery phrases or private keys. Reown On-Ramp is an action inside the connected-account modal; it is not a standalone AppKit modal view.

## Requirements

- Node.js version specified in `.nvmrc` (CI uses the pinned version)
- npm version compatible with the Node.js version specified in `.nvmrc`

## Local development

```sh
git clone https://github.com/vectolith/pluco-network.git
cd pluco-network
npm ci        # exact versions from package-lock.json
npm run dev   # http://localhost:3000
```

To preview with the same base path as production:

```sh
NEXT_PUBLIC_BASE_PATH=/pluco-network npm run dev
```

## Build and export

```sh
NEXT_PUBLIC_BASE_PATH=/pluco-network npm run build   # prerenders every route into ./out
npx serve out                                # serve the export locally
```

The site uses `output: "export"` in `next.config.ts`, so there is no Node server in production and `npm start` is not part of the deploy path. Any static host works: GitHub Pages, Cloudflare Pages, Netlify, or S3.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Static export into `./out` |
| `npm run lint` | Lint |
| `npm test` | Run frontend input and injected-wallet regression tests |

## Product architecture

PLUCO is a consumer marketplace. Its technical implementation is maintained in this repository, but customers use PLUCO to discover artwork, manage collections, connect and fund wallets, mint, buy, sell and manage offers. Contract addresses and network information are disclosed for transparency and transaction verification, not positioned as developer features.

## Launching a collection and creating a piece

The product is a static export and can run fully on GitHub Pages. Wallet transactions are
submitted directly through the visitor's wallet; no server-side private key is used.

1. Open /launch and connect a wallet. Collection deployment targets Base mainnet (chain 8453).
2. Set the collection name, symbol, supply, price, per-wallet limit, royalty receiver and treasury.
3. Confirm the collection deployment transaction in the wallet.
4. Confirm a second transaction to register the new collection in the configured onchain registry.
5. Use **Create a piece in this collection**. The mint page opens with the new contract selected,
   so it does not require editing public/config.json or rebuilding the site.
6. Upload an artwork image, enter its title and optional description, and let PLUCO
   create and store the ERC-721 metadata JSON. Alternatively, paste an existing public metadata URI.
7. Approve the mint transaction in the connected wallet. If the public sale is open, anyone can
   mint at the configured price. The collection owner can also use the creator reserve mint;
   it costs Base network gas but does not charge the public mint price.

The mint page without a collection query parameter continues to use the reference collection
address from public/config.json. Newly launched collections are passed directly through the
/mint?collection=0x... route and remain indexed by the onchain registry after registration.

Artwork and metadata are stored in the public Supabase Storage bucket `pluco-artwork`.
The creator must be signed into a PLUCO email/password account to upload; wallet connection
remains a separate approval step. The bucket is public-read and restricts writes to each
authenticated account's own UID folder. Apply [the one-time storage SQL setup](docs/artwork-storage.md)
to the Supabase project before using uploads. This storage is not IPFS or Arweave; see the
storage documentation for the persistence and portability trade-offs. Existing IPFS or
public HTTPS metadata URIs can still be entered manually. The launch page uses
public/contracts/VectolithOriginals.json, generated by npm run compile in contracts,
for the collection creation bytecode.

### What the contract enforces

- one-of-one tokens, each with its own metadata URI
- price, supply and wallet limit fixed at deploy
- 7.5% default EIP-2981 royalty at deployment; the collection owner can change it, and resale venues decide whether to honor it
- primary mint fee routed to the treasury; the deployer sets it at launch, hard-capped at 10% (the reference deployment is currently 2.5%)
- owner reserve minting without payment

Verified end to end against a local EVM: deploy, sale gate, exact-price check,
per-wallet limit, fee routing to treasury and the royalty maths.

## Deployment

Merging to `main` deploys automatically: `.github/workflows/deploy.yml` builds the static export and publishes `out/` to the `gh-pages` branch, which GitHub Pages serves.

To deploy by hand: `npm run deploy` (builds, then publishes to `gh-pages`). It needs a `gh` login with push access to the repo.



## Offers and bids

The existing deployed V1 marketplace does not support offers. PLUCO will not display browser-local or simulated bids as real offers. The unified marketplace implementation includes native-ETH escrow, expiry and cancellation, current-owner acceptance, safe NFT delivery, pull-payment refunds and seller/creator/treasury accounting. The buyer and seller offer panel is integrated but remains feature-gated until the unified contract is deployed and verified on Base. The deployment script reuses the current registry address, so existing registered collections do not need to be re-registered. Existing V1 listings and purchases continue to use their current deployed settlement contract.


## Onchain offers and listings

Offers are funded with native ETH when created; the contract holds the escrow until the current NFT owner accepts, or the bidder cancels / anyone expires the offer. Refunds and sale proceeds use pull-payment credits. Offer acceptance re-checks current ownership, collection registration and marketplace approval, then uses safe ERC-721 delivery. Settlement reserves the marketplace fee first and caps EIP-2981 royalties to the remaining sale amount. Offer history is enumerable through bounded pagination. These capabilities are implemented in the unified marketplace candidate and integrated behind a deployment verification flag. They are not live on Base until the candidate is deployed, verified, and explicitly enabled in public/config.json.


### Deploying and verifying the unified marketplace

The unified settlement contract is `contracts/src/PLUCOMarketplace.sol`. It accepts the existing registry address, so collections already registered in the current Base registry remain eligible without re-registration. The deployment script refuses non-Base networks and checks the registry, treasury, owner, fee and existing PLUCO Originals registration after deployment.

From `contracts/`, install the pinned dependencies and run:

```sh
npm ci
PRIVATE_KEY=... npm run deploy:unified:base
forge build
bash scripts/verify-unified-marketplace.sh
```

Set `MARKETPLACE_OWNER`, `MARKETPLACE_REGISTRY`, `TREASURY`, and `PROTOCOL_FEE_BPS` explicitly when the deployment differs from the defaults. Never put a private key in source control or public CI variables. The deployment script writes a local deployment manifest and deliberately leaves frontend offers disabled. The manifest must be reviewed and committed only after the address and deployment transaction are confirmed. Source verification and independent security review are still required before changing `marketplace` or enabling `marketplaceOffersEnabled` in `public/config.json`.


During the cutover, keep the previous marketplace address in `legacyMarketplace` and its original deployment transaction in `legacyMarketplaceDeploymentTx`. The active `marketplace` and `marketplaceDeploymentTx` point to the unified contract. The gallery reads listings from both addresses, routes each purchase and seller management action to the contract that created that listing, and filters listings whose seller no longer owns the NFT or whose marketplace approval has been revoked. This preserves settlement for existing listings rather than silently stranding them at cutover.
