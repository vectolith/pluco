import type { SupabaseClient } from "@supabase/supabase-js";
import { artworkExtension, ARTWORK_BUCKET, buildArtworkMetadata, validateArtworkFile } from "./artwork";
import { verifyPublicTokenMetadata } from "./metadata-validation";

export async function uploadArtworkAndMetadata(
  supabase: SupabaseClient,
  userId: string,
  file: File,
  name: string,
  description: string,
): Promise<string> {
  const validation = validateArtworkFile(file);
  if (validation) throw new Error(validation);
  if (!userId || userId.includes("/")) throw new Error("Your PLUCO account session is invalid.");

  const extension = artworkExtension(file.type);
  if (!extension) throw new Error("Unsupported artwork format.");
  const id = crypto.randomUUID();
  const imagePath = userId + "/" + id + "." + extension;
  const metadataPath = userId + "/" + id + ".json";
  const storage = supabase.storage.from(ARTWORK_BUCKET);

  const imageResult = await storage.upload(imagePath, file, {
    cacheControl: "31536000",
    contentType: file.type,
    upsert: false,
  });
  if (imageResult.error) {
    const message = imageResult.error.message;
    if (/bucket not found|not found/i.test(message)) {
      throw new Error("PLUCO artwork storage is not configured yet. The pluco-artwork bucket setup must be applied in Supabase.");
    }
    if (/row-level security|policy|permission/i.test(message)) {
      throw new Error("Supabase blocked this upload. Apply the PLUCO artwork storage policies and make sure you are signed in to your PLUCO account.");
    }
    throw new Error("Artwork upload failed: " + message);
  }

  const imageUrl = storage.getPublicUrl(imagePath).data.publicUrl;
  let metadata: ReturnType<typeof buildArtworkMetadata>;
  try {
    metadata = buildArtworkMetadata(name, description, imageUrl);
  } catch (error) {
    await storage.remove([imagePath]);
    throw error;
  }

  const metadataResult = await storage.upload(
    metadataPath,
    new Blob([JSON.stringify(metadata, null, 2)], { type: "application/json" }),
    {
      cacheControl: "31536000",
      contentType: "application/json",
      upsert: false,
    },
  );
  if (metadataResult.error) {
    await storage.remove([imagePath]);
    throw new Error("The artwork uploaded, but its metadata could not be saved: " + metadataResult.error.message);
  }

  const metadataUrl = storage.getPublicUrl(metadataPath).data.publicUrl;
  try {
    await verifyPublicTokenMetadata(metadataUrl);
  } catch (error) {
    await storage.remove([imagePath, metadataPath]);
    const reason = error instanceof Error ? error.message : "Public metadata could not be verified.";
    throw new Error("The upload was removed because its public metadata check failed: " + reason);
  }

  return metadataUrl;
}
