export type Collection = {
  slug: string;
  name: string;
  creator: string;
  category: string;
  description: string;
  members: string;
  accent: string;
  featured?: boolean;
  image?: string;
  external?: string;
};

// No editorial collection profiles are published yet. Live Base registry data is
// rendered separately by LiveCollections and is the source of truth.
export const collections: Collection[] = [];

export const creators = [
  {
    name: "PLUCO",
    role: "Digital artist · Base",
    works: "Creator profile",
    accent: "from-white/25 to-ink",
    image: "/brand/pluco-wordmark-white.png",
    href: "https://opensea.io/pluco",
  },
];
