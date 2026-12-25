# Market data

Per-token and per-collection market figures (floor, last price, all-time high, market cap)
are computed from trade history, not read from the contracts.

## Definitions

| Figure | How it is calculated |
| --- | --- |
| Floor price | Lowest active listing price in the collection (`min(price) where active`). Per token it is that token's lowest active ask. |
| Last price | Price of the most recent sale, by block then log index. |
| All-time high | Highest sale price ever recorded. Based on sales only, never on an asking price. |
| Market cap | Floor price x tokens minted in the collection. |
| Supply | Number of tokens minted (ERC-721 `Transfer` from the zero address). |
| Sales count | Number of `Sold` events. |

All amounts are native ETH on Base (chain id 8453) stored in wei.

## Events used

From the marketplace (`0x0bbdc74bd7144a32f29196753fd7727995df8e3c`):
`Listed`, `PriceUpdated`, `Delisted`, `Sold`.

From each collection (ERC-721): `Transfer` with `from = 0x0` for mints.

## Read with care

Thin volume: one sale sets the last price and the highest listing sets the floor, so a
single trade can move every figure on the page. Volume and sales count belong next to the
numbers wherever they are shown, and the chart should plot sales, not listings.

Listing price is not a sale: the floor can jump on a seller's ask alone, and it disappears
when that listing is cancelled or filled.

Royalty and protocol fee come out of the sale price before the seller is credited, so
"last price" is the buyer's total, not the seller's proceeds.

## Storage

`supabase/migrations/20261225000100_pluco_market_index.sql` defines `market_listings`,
`market_sales`, `market_tokens`, and the views `token_stats` and `collection_stats`.

## Indexing

`scripts/market-index.mjs` reads the marketplace logs over a Base RPC endpoint and upserts
them. It is a full pass, so for a live feed run it on a schedule or switch it to follow
blocks from the last indexed one. Without Supabase settings it runs dry and prints counts.
