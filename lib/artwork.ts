export const ARTWORK_BUCKET = "pluco-artwork";
export const MAX_ARTWORK_BYTES = 10 * 1024 * 1024;

const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export type ArtworkMetadata = {
  name: string;
  description: string;
  image: string;
  attributes: [];
};

export function validateArtworkFile(file: { type: string; size: number }): string | null {
  if (!IMAGE_TYPES[file.type]) return "Choose a PNG, JPEG, WebP or GIF image.";
  if (file.size <= 0) return "The selected image is empty.";
  if (file.size > MAX_ARTWORK_BYTES) return "The image must be 10 MB or smaller.";
  return null;
}

export function artworkExtension(mimeType: string): string | null {
  return IMAGE_TYPES[mimeType] ?? null;
}

export function buildArtworkMetadata(name: string, description: string, image: string): ArtworkMetadata {
  const title = name.trim();
  if (!title) throw new Error("Enter a title for the piece.");
  if (title.length > 100) throw new Error("The title must be 100 characters or fewer.");
  if (description.length > 1000) throw new Error("The description must be 1,000 characters or fewer.");
  if (!/^https:\/\//i.test(image)) throw new Error("The uploaded artwork URL is invalid.");
  return { name: title, description: description.trim(), image, attributes: [] };
}
