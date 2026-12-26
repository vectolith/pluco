const IPFS_GATEWAY = "https://gateway.lighthouse.storage/ipfs/";

export type PublicTokenMetadata = {
  name: string;
  description?: string;
  image: string;
  attributes?: unknown[];
};

export function resolvePublicTokenUrl(value: string): string {
  const uri = value.trim();
  if (uri.startsWith("ipfs://")) {
    const path = uri.slice("ipfs://".length).replace(/^ipfs\//, "");
    if (!path || path.split("/").some((part) => part === "..")) {
      throw new Error("The IPFS URI is invalid.");
    }
    return IPFS_GATEWAY + path;
  }

  let parsed: URL;
  try {
    parsed = new URL(uri);
  } catch {
    throw new Error("Use a public HTTPS or IPFS metadata URI.");
  }
  if (
    parsed.protocol !== "https:" ||
    !parsed.hostname ||
    parsed.username ||
    parsed.password ||
    parsed.hostname === "localhost" ||
    parsed.hostname.endsWith(".localhost") ||
    parsed.hostname.endsWith(".local")
  ) {
    throw new Error("Metadata and image URLs must be publicly accessible HTTPS or IPFS URLs.");
  }
  return parsed.toString();
}

export function parsePublicTokenMetadata(value: unknown): PublicTokenMetadata {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("The metadata URL did not return a JSON object.");
  }
  const record = value as Record<string, unknown>;
  if (typeof record.name !== "string" || !record.name.trim()) {
    throw new Error("The metadata JSON must contain a non-empty name.");
  }
  if (typeof record.image !== "string" || !record.image.trim()) {
    throw new Error("The metadata JSON must contain a public image URL.");
  }
  if (record.description !== undefined && typeof record.description !== "string") {
    throw new Error("The metadata description must be text.");
  }
  if (record.attributes !== undefined && !Array.isArray(record.attributes)) {
    throw new Error("The metadata attributes must be an array.");
  }
  resolvePublicTokenUrl(record.image);
  return {
    name: record.name.trim(),
    ...(typeof record.description === "string" ? { description: record.description } : {}),
    image: record.image.trim(),
    ...(Array.isArray(record.attributes) ? { attributes: record.attributes } : {}),
  };
}

export async function verifyPublicTokenMetadata(uri: string): Promise<PublicTokenMetadata> {
  const metadataUrl = resolvePublicTokenUrl(uri);
  let response: Response;
  try {
    response = await fetch(metadataUrl, { cache: "no-store" });
  } catch {
    throw new Error("The metadata URL could not be reached. Check that it is public and try again.");
  }
  if (!response.ok) {
    throw new Error("The metadata URL returned HTTP " + response.status + ".");
  }
  if (response.url && resolvePublicTokenUrl(response.url) !== response.url) {
    throw new Error("The metadata URL redirected to an unsupported address.");
  }
  const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.includes("json")) {
    throw new Error("The metadata URL must return JSON.");
  }

  let metadata: PublicTokenMetadata;
  try {
    metadata = parsePublicTokenMetadata(await response.json());
  } catch (error) {
    if (error instanceof Error) throw error;
    throw new Error("The metadata response is not valid JSON.");
  }

  let imageResponse: Response;
  try {
    imageResponse = await fetch(resolvePublicTokenUrl(metadata.image), { method: "GET", cache: "no-store" });
  } catch {
    throw new Error("The artwork image URL could not be reached.");
  }
  if (!imageResponse.ok) {
    throw new Error("The artwork image URL returned HTTP " + imageResponse.status + ".");
  }
  const imageType = imageResponse.headers.get("content-type")?.toLowerCase() ?? "";
  if (!imageType.startsWith("image/")) {
    throw new Error("The metadata image URL did not return an image.");
  }
  await imageResponse.body?.cancel();
  return metadata;
}
