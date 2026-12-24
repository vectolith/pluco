"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, UploadCloud } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase";
import { uploadArtworkAndMetadata } from "@/lib/artwork-storage";
import { validateArtworkFile } from "@/lib/artwork";
import { verifyPublicTokenMetadata } from "@/lib/metadata-validation";

export function ArtworkUploader({ onUploaded }: { onUploaded: (uri: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  function chooseFile(next: File | null) {
    setStatus("");
    setFile(next);
    setPreview(next ? URL.createObjectURL(next) : "");
    if (next) {
      const issue = validateArtworkFile(next);
      if (issue) setStatus(issue);
    }
  }

  async function upload() {
    if (!file) {
      setStatus("Choose the artwork image first.");
      return;
    }
    const issue = validateArtworkFile(file);
    if (issue) {
      setStatus(issue);
      return;
    }
    setBusy(true);
    setStatus("Uploading artwork and metadata…");
    try {
      const supabase = supabaseBrowser();
      const { data, error } = await supabase.auth.getSession();
      if (error) throw new Error("Could not verify your PLUCO account: " + error.message);
      const userId = data.session?.user.id;
      if (!userId) throw new Error("Sign in to your PLUCO account before uploading artwork. Wallet connection alone is not an account session.");
      const uri = await uploadArtworkAndMetadata(supabase, userId, file, name, description);
      setStatus("Upload complete. Checking public metadata and artwork…");
      await verifyPublicTokenMetadata(uri);
      onUploaded(uri);
      setStatus("Artwork uploaded and public metadata verified. The metadata URL is ready to mint.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Artwork upload failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-5 border border-line bg-ink/40 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-paper">Create piece metadata</p>
          <p className="mt-1 text-xs leading-5 text-faint">Upload artwork and generate its public ERC-721 metadata JSON.</p>
        </div>
        <ImagePlus size={18} className="shrink-0 text-body" />
      </div>

      <label className="mt-4 block">
        <span className="text-xs text-body">Artwork title</span>
        <input value={name} onChange={(event) => setName(event.target.value)} maxLength={100} placeholder="Name this piece" className="focus-ring mt-2 w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-paper" />
      </label>
      <label className="mt-3 block">
        <span className="text-xs text-body">Description <span className="text-faint">(optional)</span></span>
        <textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={1000} rows={3} placeholder="Tell collectors about the work" className="focus-ring mt-2 w-full resize-y rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-paper" />
      </label>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="sr-only"
        onChange={(event) => {
          chooseFile(event.currentTarget.files?.[0] ?? null);
          event.currentTarget.value = "";
        }}
      />
      <button type="button" onClick={() => inputRef.current?.click()} className="focus-ring mt-3 flex w-full items-center gap-3 rounded-lg border border-dashed border-line-strong p-3 text-left transition hover:border-paper/50">
        {preview ? (
          <Image src={preview} alt="Artwork preview" width={64} height={64} unoptimized className="h-16 w-16 rounded-md object-cover" />
        ) : (
          <span className="grid h-16 w-16 place-items-center rounded-md bg-surface"><ImagePlus size={20} className="text-faint" /></span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs font-medium text-paper">{file?.name || "Choose artwork image"}</span>
          <span className="mt-1 block text-[11px] text-faint">PNG, JPEG, WebP or GIF · maximum 10 MB</span>
        </span>
        <UploadCloud size={16} className="shrink-0 text-body" />
      </button>

      <button type="button" onClick={() => void upload()} disabled={busy || !file || !name.trim()} className="focus-ring mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-paper px-5 py-3 text-sm font-semibold text-ink disabled:opacity-45">
        {busy ? <Loader2 size={15} className="animate-spin" /> : <UploadCloud size={15} />}
        {busy ? "Uploading…" : "Upload artwork and prepare piece"}
      </button>
      {status ? <p role="status" aria-live="polite" className="mt-3 text-xs leading-5 text-body">{status}</p> : null}
      <p className="mt-3 text-[11px] leading-5 text-faint">Files are stored in PLUCO’s public artwork bucket. Uploads require a signed-in PLUCO account; your connected wallet separately approves the mint transaction. <a href="https://github.com/vectolith/pluco-network/blob/main/docs/artwork-storage.md" target="_blank" rel="noreferrer" className="link-underline text-body">Storage setup details</a>.</p>
    </div>
  );
}
