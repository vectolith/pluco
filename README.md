<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/brand/pluco-tile-dark.png">
  <img src="public/brand/pluco-tile-light.png" alt="PLUCO" width="132" height="132">
</picture>

# PLUCO

PLUCO is a digital art marketplace on Base. Creators launch collections and mint artwork. Collectors discover pieces, connect a wallet, and buy or sell supported items.

**Live site:** [pluco.pages.dev](https://pluco.pages.dev)  
**Repository:** [vectolith/pluco](https://github.com/vectolith/pluco)

## What works

- Browse collections, creators and artwork.
- Connect a supported wallet on Base (chain ID 8453).
- Sign in to a PLUCO account with email and password.
- Upload artwork and metadata through Supabase Storage.
- Launch and register collections, then mint pieces.
- Create listings and purchase items supported by the deployed marketplace.
- View activity, collection information and product documentation.

Account sign-in and wallet connection are separate. PLUCO never asks for wallet recovery phrases or private keys.

## Network and contracts

PLUCO currently targets **Base mainnet**.

| Contract | Address |
| --- | --- |
| Collection registry | `0x9218b355bb2e69a0f53e072c697e74e1ad63f9ff` |
| Originals collection | `0x1f49c091da217f73493a5b517f490865dbabe15d` |
| Marketplace | `0x0bbdc74bd7144a32f29196753fd7727995df8e3c` |

The deployed marketplace is immutable. The unified marketplace implementation, including escrow-backed offers, is not live until it has been independently reviewed, deployed and verified. Do not treat pending features or local tests as live on-chain functionality.

## Run locally

Requirements: Node.js version from `.nvmrc` and npm.

```sh
git clone https://github.com/vectolith/pluco.git
cd pluco
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Checks

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

Contract tests:

```sh
cd contracts
forge test
```

## Hosting

The production site is hosted on [Cloudflare Pages](https://pluco.pages.dev). Changes pushed to `main` trigger a production build. GitHub Pages is retained as a fallback.

The current production build passed the repository build workflow and its live-host smoke test, which checks the homepage, static assets and primary routes. This does not simulate wallet signatures or submit real transactions.

## Documentation

- [Product and hosting notes](docs/hosting.md)
- [Contract CI and verification](docs/contracts-ci.md)
- [Artwork storage setup](docs/artwork-storage.md)
