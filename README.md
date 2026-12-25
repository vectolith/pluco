<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/pluco-tile-dark.png">
    <img src="public/brand/pluco-tile-light.png" alt="PLUCO" width="132" height="132">
  </picture>
</p>

# PLUCO

Digital art marketplace on Base. Creators launch collections and mint artwork; collectors connect a wallet and buy or sell.

[pluco.pages.dev](https://pluco.pages.dev)

## Contracts (Base mainnet)

| Contract | Address |
| --- | --- |
| Collection registry | `0x9218b355bb2e69a0f53e072c697e74e1ad63f9ff` |
| Originals collection | `0x1f49c091da217f73493a5b517f490865dbabe15d` |
| Marketplace | `0x0bbdc74bd7144a32f29196753fd7727995df8e3c` |

## Run locally

```sh
git clone https://github.com/vectolith/pluco.git
cd pluco
npm ci
npm run dev
```

Checks: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. Contract tests: `cd contracts && forge test`.

## Docs

- [Hosting](docs/hosting.md)
- [Contract CI](docs/contracts-ci.md)
- [Artwork storage](docs/artwork-storage.md)
