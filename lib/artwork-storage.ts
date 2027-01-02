import type { SupabaseClient } from "@supabase/supabase-js";
import {
  artworkExtension,
  ARTWORK_BUCKET,
  buildArtworkMetadata,
  buildCollectionProfile,
  evaluateUploadQuota,
  validateArtworkFileContents,
  type ExistingUpload,
  type CollectionProfileInput,
} from "./artwork";
import { verifyPublicTokenMetadata } from "./metadata-validation";
import { ensureIpfsUri, pinFileToIpfs, pinJsonToIpfs } from "./ipfs-upload";

/**
 * Cache lifetime for uploaded artwork/metadata: one hour, not a year.
 * Object names are unique per upload, but a moderation takedown or a
 * replaced object must stop being served from browser/CDN caches
 * promptly -- a year-long cache-control would keep blocked content
 * alive in caches long after the object is deleted.
 */
export const ARTWORK_CACHE_CONTROL_SECONDS = "3600";

/**
 * Read the account folder and enforce the per-account upload quota
 * before anything is written. Fails closed: if existing usage cannot
 * be read, the upload does not proceed (server-side enforcement is in
 * supabase/migrations/20261231000100_upload_quota_moderation.sql).
 */
async function assertUploadQuota(
  supabase: SupabaseClient,
  userId: string,
  incoming: { count: number; bytes: number },
): Promise<void> {
  const storage = supabase.storage.from(ARTWORK_BUCKET);
  const existing: ExistingUpload[] = [];
  const pageSize = 1000;
  for (let offset = 0; offset < 10000; offset += pageSize) {
    const { data, error } = await storage.list(userId, { limit: pageSize, offset });
    if (error) {
      throw new Error("Could not verify your upload quota, so nothing was uploaded: " + error.message);
    }
    for (const row of data ?? []) {
      if (!row || row.id === null) continue; // folder placeholder rows
      const meta = (row as { metadata?: { size?: unknown } | null }).metadata;
      const size = typeof meta?.size === "number" && Number.isFinite(meta.size) ? meta.size : 0;
      const created = row.created_at ? Date.parse(row.created_at) : NaN;
      existing.push({ size, createdAt: Number.isFinite(created) ? created : null });
    }
    if (!data || data.length < pageSize) break;
  }
  const problem = evaluateUploadQuota(existing, incoming);
  if (problem) throw new Error(problem);
}

export async function uploadArtworkAndMetadata(
  supabase: SupabaseClient,
  userId: string,
  file: File,
  name: string,
  description: string,
  traits: { trait_type: string; value: string }[] = [],
  externalUrl?: string,
): Promise<string> {
  const validation = await validateArtworkFileContents(file);
  if (validation) throw new Error(validation);
  if (!userId || userId.includes("/")) throw new Error("Your PLUCO account session is invalid.");

  const extension = artworkExtension(file.type);
  if (!extension) throw new Error("Unsupported artwork format.");
  await assertUploadQuota(supabase, userId, { count: 2, bytes: file.size + 16 * 1024 });
  // Image and metadata are pinned to IPFS; both addresses are ipfs://.
  // No hosted fallback: if pinning is unavailable the upload fails.
  const imageUri = await pinFileToIpfs(supabase, file);
  const metadata = buildArtworkMetadata(name, description, imageUri, traits, externalUrl);
  const metadataUri = await pinJsonToIpfs(supabase, metadata, name.trim() || "pluco-piece");
  await verifyPublicTokenMetadata(metadataUri);
  return metadataUri;
}

async function uploadProfileImage(
  supabase: SupabaseClient,
  file: File,
): Promise<{ url: string }> {
  const validation = await validateArtworkFileContents(file);
  if (validation) throw new Error(validation);
  if (!artworkExtension(file.type)) throw new Error("Unsupported image format.");
  return { url: await pinFileToIpfs(supabase, file) };
}
}

/**
 * Upload logo/banner (when provided) and the collection profile JSON, and
 * return its ipfs:// URI for the registry metadataURI. Existing hosted
 * image URLs are pinned to IPFS on republish, never kept hosted.
 */
export type UploadedCollectionProfile = {
  /** ipfs:// profile JSON URI (registry metadataURI / contractURI). */
  uri: string;
  /** Published 1:1 artwork URL actually used in the profile, or null. */
  coverImage: string | null;
  /** Published banner URL actually used in the profile, or null. */
  bannerImage: string | null;
};

export async function uploadCollectionProfile(
  supabase: SupabaseClient,
  userId: string,
  input: CollectionProfileInput & { logoFile?: File | null; bannerFile?: File | null }
): Promise<string> {
  return (await uploadCollectionProfileDetailed(supabase, userId, input)).uri;
}

/**
 * As uploadCollectionProfile, but also returns the published image URLs.
 * Callers that must republish the same profile with one field changed
 * (launch adds external_link once the contract address exists) pass
 * those URLs back with no files, so the artwork/banner are uploaded
 * once — not re-uploaded (and re-counted against quota) per publish.
 */
export async function uploadCollectionProfileDetailed(
  supabase: SupabaseClient,
  userId: string,
  input: CollectionProfileInput & { logoFile?: File | null; bannerFile?: File | null }
): Promise<UploadedCollectionProfile> {
  if (!userId || userId.includes("/")) throw new Error("Your PLUCO account session is invalid.");
  // Validate the text fields before uploading anything, so a bad link does
  // not leave orphaned images in storage.
  buildCollectionProfile({ ...input, coverImage: input.coverImage ?? null, bannerImage: input.bannerImage ?? null });
  if (input.logoFile) { const problem = await validateArtworkFileContents(input.logoFile); if (problem) throw new Error(problem); }
  if (input.bannerFile) { const problem = await validateArtworkFileContents(input.bannerFile); if (problem) throw new Error(problem); }
  const incomingFiles = [input.logoFile, input.bannerFile].filter(Boolean) as File[];
  await assertUploadQuota(supabase, userId, {
    count: incomingFiles.length + 1,
    bytes: incomingFiles.reduce((sum, f) => sum + f.size, 0) + 16 * 1024,
  });
  const logo = input.logoFile
    ? await uploadProfileImage(supabase, input.logoFile)
    : input.coverImage
      ? { url: await ensureIpfsUri(supabase, input.coverImage) }
      : null;
  const banner = input.bannerFile
    ? await uploadProfileImage(supabase, input.bannerFile)
    : input.bannerImage
      ? { url: await ensureIpfsUri(supabase, input.bannerImage) }
      : null;
  const profile = buildCollectionProfile({
    ...input,
    coverImage: logo?.url ?? null,
    bannerImage: banner?.url ?? null,
  });
  const uri = await pinJsonToIpfs(supabase, profile, input.name.trim() || "pluco-collection");
  return {
    uri,
    coverImage: profile.image ?? null,
    bannerImage: profile.banner_image ?? null,
  };
}
