"use client";

import { useEffect, useState } from "react";
import { ImagePlus, Loader2, Upload } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase";

const BUCKET = "pluco-artwork";
const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]);

type Props = { onCreated: (uri: string) => void };

export function PieceMetadataUploader({ onCreated }: Props) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [attributes, setAttributes] = useState("[]");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  async function upload() {
    setError("");
    setStatus("");
    if (!name.trim()) return setError("Add a name for this piece.");
    if (!file) return setError("Choose an artwork image first.");
    if (!IMAGE_TYPES.has(file.type)) return setError("Use a JPEG, PNG, WebP, GIF or AVIF image.");
    if (file.size > MAX_IMAGE_BYTES) return setError("The image must be 15 MB or smaller.");

    let parsedAttributes: unknown;
    try {
      parsedAttributes = JSON.parse(attributes);
      if (!Array.isArray(parsedAttributes)) throw new Error("Attributes must be a JSON array.");
      if (parsedAttributes.length > 50) throw new Error("Use no more than 50 attributes.");
    } catch (cause) {
      return setError(cause instanceof Error ? cause.message : "Attributes must be valid JSON.");
    }

    setBusy(true);
    try {
      const supabase = supabaseBrowser();
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData.user) {
        throw new Error("Sign in to your PLUCO account before uploading artwork.");
      }

      const id = crypto.randomUUID();
      const extension = file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1];
      const imagePath = userData.user.id + "/" + id + "." + extension;
      const imageUpload = await supabase.storage.from(BUCKET).upload(imagePath, file, {
        cacheControl: "31536000",
        contentType: file.type,
        upsert: false,
      });
      if (imageUpload.error) {
        if (/bucket not found|not found/i.test(imageUpload.error.message)) {
          throw new Error("PLUCO artwork storage is not configured yet. The storage migration must be applied to the connected Supabase project.");
        }
        throw new Error("Artwork upload failed: " + imageUpload.error.message);
      }

      const imageUrl = supabase.storage.from(BUCKET).getPublicUrl(imagePath).data.publicUrl;
      if (!imageUrl) throw new Error("Supabase did not return a public artwork URL.");

      const metadata = {
        name: name.trim(),
        description: description.trim(),
        image: imageUrl,
        attributes: parsedAttributes,
      };
      const metadataPath = userData.user.id + "/" + id + ".json";
      const metadataUpload = await supabase.storage.from(BUCKET).upload(
        metadataPath,
        new Blob([JSON.stringify(metadata, null, 2)], { type: "application/json" }),
        { cacheControl: "31536000", contentType: "application/json", upsert: false },
      );
      if (metadataUpload.error) {
        await supabase.storage.from(BUCKET).remove([imagePath]);
        throw new Error("Metadata upload failed: " + metadataUpload.error.message);
      }

      const metadataUrl = supabase.storage.from(BUCKET).getPublicUrl(metadataPath).data.publicUrl;
      if (!metadataUrl) throw new Error("Supabase did not return a public metadata URL.");
      onCreated(metadataUrl);
      setStatus("Artwork and ERC-721 metadata uploaded. The metadata URI is ready for minting.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Upload failed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-6 border border-line bg-ink/40 p-4 sm:p-5">
      <div className="flex items-center gap-2">
        <ImagePlus size={15} className="text-body" />
        <h3 className="text-sm font-medium text-paper">Upload artwork and prepare metadata</h3>
      </div>
      <p className="mt-2 text-xs leading-5 text-faint">
        Uploads to PLUCO's public artwork storage. Your PLUCO account is used for upload permissions; your wallet still signs the mint.
      </p>
      <label className="mt-4 block text-xs text-body">
        Piece name
        <input value={name} onChange={(event) => setName(event.target.value)} maxLength={120} placeholder="Name this piece" className="focus-ring mt-2 w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-paper" />
      </label>
      <label className="mt-3 block text-xs text-body">
        Description
        <textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={2000} rows={3} placeholder="Describe the artwork" className="focus-ring mt-2 w-full resize-y rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-paper" />
      </label>
      <label className="mt-3 block text-xs text-body">
        Attributes (JSON array)
        <textarea value={attributes} onChange={(event) => setAttributes(event.target.value)} rows={2} spellCheck={false} className="focus-ring mt-2 w-full resize-y rounded-lg border border-line bg-surface px-3 py-2.5 font-mono text-xs text-paper" />
      </label>
      <label className="mt-3 block cursor-pointer text-xs text-body">
        Artwork image
        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" onChange={(event) => { setFile(event.target.files?.[0] ?? null); setStatus(""); setError(""); }} className="focus-ring mt-2 block w-full text-xs text-body file:mr-3 file:rounded-full file:border-0 file:bg-paper file:px-4 file:py-2 file:text-xs file:font-semibold file:text-ink" />
        <span className="mt-1 block text-[11px] text-faint">JPEG, PNG, WebP, GIF or AVIF · maximum 15 MB</span>
      </label>
      {preview ? <div className="mt-4 overflow-hidden rounded-lg border border-line"><img src={preview} alt="Artwork preview" className="max-h-72 w-full object-contain" /></div> : null}
      <button type="button" onClick={() => void upload()} disabled={busy || !file || !name.trim()} className="focus-ring mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-paper px-5 py-3 text-sm font-semibold text-ink disabled:opacity-50">
        {busy ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
        {busy ? "Uploading artwork and metadata…" : "Upload and prepare mint URI"}
      </button>
      {status ? <p role="status" className="mt-3 text-xs leading-5 text-body">{status}</p> : null}
      {error ? <p role="alert" className="mt-3 text-xs leading-5 text-gold">{error}</p> : null}
    </section>
  );
}
