/**
 * The marketplace's data model.
 *
 * Two sources feed it: contracts on Base (registry + marketplace + ERC-721
 * metadata), and the curated demo collections that ship with the site so the
 * product is usable before anyone registers. Every row carries a source field
 * so the interface can say which one it came from rather than blurring them.
 */

export type Trait = { type: string; value: string };

export type ItemSource = "chain" | "demo";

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
  /** Exact onchain listing amount in wei. Null for demo inventory or unlisted tokens. */
  priceWei: string | null;
  listingId: number | null;
  seller: string | null;
  traits: Trait[];
  /** Rank within the collection by trait rarity, 1 = rarest. Null without traits. */
  rarityRank: number | null;
  /** Unix seconds. Only demo data carries these; chain reads have no timestamp. */
  listedAt: number | null;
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
  /** Curated demo stats. Undefined for chain collections the contracts do not report on. */
  volumeEth?: number | null;
  floorChange7d?: number | null;
  topOfferEth?: number | null;
  /** Sample price history, oldest first. Demo only. */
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
  /** Unix seconds, demo rows only. */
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

export type StatusFilter = "all" | "buy-now" | "unlisted";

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
