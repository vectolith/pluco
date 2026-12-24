/**
 * Marketplace data model. Published inventory and activity are sourced from
 * Base contracts and their emitted events; unavailable chain data stays null.
 */

export type Trait = { type: string; value: string };

export type ItemSource = "chain";

export type MarketItem = {
  /** Stable key: "<collection>:<tokenId>". */
  id: string;
  collectionKey: string;
  collectionName: string;
  category: string;
  tokenId: number;
  name: string;
  image: string | null;
  /** Cheapest active listing for display, in ETH. Null when unlisted. */
  priceEth: number | null;
  /** Exact onchain listing amount in wei. Null when no active listing exists. */
  priceWei: string | null;
  listingId: number | null;
  /** Contract that owns this listing; legacy listings remain purchasable after cutover. */
  listingMarketplace: string | null;
  seller: string | null;
  traits: Trait[];
  /** Rank within the collection by trait rarity, 1 = rarest. Null without traits. */
  rarityRank: number | null;
  source: ItemSource;
};

export type CollectionSummary = {
  key: string;
  name: string;
  category: string;
  address: string | null;
  artist: string | null;
  /** Floor across currently listed tokens, ETH. Null when nothing is listed. */
  floorEth: number | null;
  /** Tokens with an active listing. */
  listedCount: number;
  /** Minted supply where the contract reports it. */
  itemCount: number | null;
  /** Holders are not derivable from these contracts; null means unknown, not zero. */
  ownerCount: number | null;
  source: ItemSource;
  description: string;
  /** Populate only from indexed onchain events; unavailable values remain null. */
  volumeEth?: number | null;
  floorChange7d?: number | null;
  topOfferEth?: number | null;
  /** Historical onchain floor samples, oldest first; null until indexed. */
  priceHistory?: { t: number; p: number }[];
};

export type ActivityEvent = {
  id: string;
  kind: "list" | "sale" | "mint" | "cancel" | "offer" | "update";
  itemId: string;
  collectionName: string;
  tokenId: number | string;
  priceEth: number | null;
  from: string | null;
  to: string | null;
  /** Unix seconds from the event block; null when unavailable. */
  at: number | null;
  source: ItemSource;
};

/** A bid on a single token (itemId set) or on any token in a collection (itemId ""). */
export type Offer = {
  id: string;
  /** Empty string means a collection-wide offer. */
  itemId: string;
  collectionKey: string;
  collectionName: string;
  tokenId: number | null;
  priceEth: number;
  from: string | null;
  at: number | null;
  expiresAt: number | null;
  /** "local" is an offer made in this browser through the account wallet. */
  source: ItemSource | "local";
};

export type SortKey =
  | "price-asc"
  | "price-desc"
  | "recent"
  | "token-asc"
  | "rarity";

export type StatusFilter = "all" | "buy-now";

export type FilterState = {
  query: string;
  status: StatusFilter;
  categories: string[];
  collections: string[];
  traits: Record<string, string[]>;
  minPrice: number | null;
  maxPrice: number | null;
  sort: SortKey;
};

export const EMPTY_FILTERS: FilterState = {
  query: "",
  status: "all",
  categories: [],
  collections: [],
  traits: {},
  minPrice: null,
  maxPrice: null,
  sort: "recent",
};
