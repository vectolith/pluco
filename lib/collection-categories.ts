/**
 * Platform-allowed collection categories. Creators pick from this
 * dropdown only — category is never free-text user input, so the
 * directory filters stay clean and comparable.
 */
export const COLLECTION_CATEGORIES = [
  "Digital Art",
  "Photography",
  "Music",
  "Gaming",
  "PFPs",
  "Generative",
  "3D",
  "Animation",
  "Collectibles",
] as const;

export type CollectionCategory = (typeof COLLECTION_CATEGORIES)[number];

export function isCollectionCategory(value: unknown): value is CollectionCategory {
  return typeof value === "string" &&
    (COLLECTION_CATEGORIES as readonly string[]).includes(value);
}

/** Allowed category or the platform default; never passes free text through. */
export function allowedCollectionCategory(value: unknown): CollectionCategory {
  return isCollectionCategory(value) ? value : COLLECTION_CATEGORIES[0];
}
