# PLUCO Base token exchange

## Product scope

PLUCO is a consumer marketplace with two first-class markets on Base:

- NFT market: mint, list, buy, offer, and settle NFT trades.
- Token market: discover Base ERC-20 assets, inspect live market data, and swap one asset for another with a wallet-confirmed onchain transaction.

The token market is a spot swap interface, not an order book, custody service, perpetuals venue, or promise that every ERC-20 has executable liquidity.

## Routing and execution

Use LI.FI same-chain EVM routing on Base (chain ID 8453) as the initial swap aggregator. It provides executable quotes and unsigned transaction requests, and currently exposes Base liquidity through multiple supported DEX integrations. Requests must set both chain IDs to 8453; cross-chain routes are out of scope for the initial PLUCO token market. Public routing requests are keyless but rate-limited. LI.FI service fees depend on the integration and applicable terms; do not hardcode a fee rate. Show the actual fee returned for each quote, alongside venue-specific fees and gas, and do not imply that swaps are cost-free.

The browser must submit the returned transaction through the user's connected EIP-1193 wallet. PLUCO must never collect or store seed phrases or private keys. For ERC-20 input, read allowance for the exact returned approval spender, request only the required approval amount, wait for its receipt, then submit the quoted transaction. Native ETH input does not need ERC-20 approval. Re-check chain, account, quote freshness, and input/output parameters immediately before submission. Never substitute a quote or transaction after the user has reviewed it.

A quote is not a completed swap. The UI must distinguish quote, approval pending, swap pending, confirmed, reverted, and unknown/pending states. After submission, verify the receipt and track the transaction on BaseScan. A failed or dropped transaction must not be shown as successful.

## Token discovery and risk

Use LI.FI Base token list for curated discovery and token metadata. The list is curated and updated daily, not a complete registry of every ERC-20. Permit an advanced contract-address lookup for other Base ERC-20s, but validate the chain and read token name, symbol, decimals, and bytecode on Base before displaying or quoting it. A pasted token is not automatically trusted.

Show the token's source and verification status (verified, unverified, or flagged) when supplied. Flagged assets must not be promoted in default discovery. Unverified assets require an explicit warning before quote or trade. Never infer trust from a ticker, logo, social profile, or matching token name. Addresses are the canonical identity; symbols are not unique.

All Base tokens means broad address-based discovery and routing where a supported venue has executable liquidity. It does not mean every ERC-20 contract is safe, listed, priced, or swappable. No route should be fabricated when liquidity or aggregator coverage is absent.

## Live market data

Use DexScreener public Base token/pair endpoints for market presentation (USD price, 24-hour change, volume, liquidity, FDV/market cap where supplied, and pair URL). Select the most liquid eligible Base pair for the displayed reference price; do not average unrelated pools or trust a token-provided price. Prices are informational and can differ from the actual executable quote.

Refresh visible market data on a bounded interval, debounce search, batch token requests where possible, and respect provider rate limits. Display the source and last-updated time. On request failure, retain the last known value only with an explicit stale indicator; never relabel cached data as live. The swap quote returned by the router is authoritative for the proposed transaction, not the displayed market ticker.

## Fees and gas

Do not add a PLUCO swap fee by default. Disclose routing-provider and venue fees included in each quote. Base network gas is paid in native ETH even when the user swaps ERC-20s or buys an NFT with USDC. Check for a usable ETH gas balance before prompting for a transaction and explain the requirement without implying that a token balance pays gas.

## NFT settlement currencies

The deployed V1 NFT marketplace is immutable and accepts native ETH. It cannot be relabeled as USDC or arbitrary ERC-20 settlement. The USDC successor is a separate contract and is not deployed. Multi-token NFT settlement requires a separately deployed and reviewed marketplace implementation with an explicit allowlist of payment tokens, decimal-safe accounting, per-token escrow/credits, and migration rules. Token swaps and NFT settlement are independent product surfaces and must not be conflated.

## Security and release gates

- Pin Base chain ID and validate every token/contract address.
- Never execute arbitrary calldata from a token metadata source.
- Only submit the exact router transaction returned for the displayed quote.
- Use strict quote freshness, minimum received amount, slippage display, and explicit confirmation.
- Handle fee-on-transfer, rebasing, paused, blacklisted, and non-standard ERC-20s as unsupported unless the router explicitly simulates and supports them.
- Do not promote tokens solely because they have a price or liquidity pool.
- Add unit tests for token normalization, decimal parsing, risk status, quote validation, and stale-price behavior.
- Add integration tests for ERC-20 approval, native-asset swaps, same-chain route validation, wallet rejection, reverted receipts, and successful receipts.
- No mainnet deployment, approval, swap, or fee-spending transaction is performed as part of code changes.

## Hosting constraints

The current site is a static Next.js export hosted on GitHub Pages. The initial implementation must therefore avoid server-only secrets and server API routes. Use keyless public read/quote endpoints from the browser with request debouncing, bounded refresh, and honest rate-limit/error handling. Do not expose a paid API key in client code. If traffic outgrows public quotas, a separately funded server-side proxy can be considered later; it is not a prerequisite for the zero-budget static deployment.
## Official brand assets

Every visible chain, token, wallet, protocol, DEX, aggregator, and market-data provider mark must use that project's authentic official asset. Source logos from the project's official brand kit or official source repository, and follow its current trademark, attribution, colour, and clear-space rules. Do not redraw, approximate, recolour, stretch, or replace a real logo with a generic icon. If an official asset cannot be verified or its usage permission is unclear, omit the logo rather than inventing a substitute. Token identity must still be shown by its verified contract address and readable name/symbol; a logo alone is never proof of authenticity.

PLUCO's own logo must continue to use the existing official repository asset. USDC must use Circle's approved USDC asset; Base must use Base's official mark; LI.FI and any other execution provider must use their own official asset only where its terms permit that use; market-data providers must be identified accurately without implying sponsorship or partnership. Provider attribution must not imply endorsement or partnership.
