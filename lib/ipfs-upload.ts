"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { isResolvableIpfs } from "./market/uri";

/**
 * Client side of /api/ipfs-pin: every upload returns an ipfs:// URI.
 * There is deliberately no hosted-URL fallback.
 */

async function pin(supabase: SupabaseClient, init: RequestInit): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Sign in to your PLUCO account before uploading.");
  const response = await fetch("/api/ipfs-pin/", {
    ...init,
    method: "POST",
    headers: { ...(init.headers || {}), authorization: "Bearer " + token },
  });
  const body = (await response.json().catch(() => null)) as { uri?: unknown; error?: unknown } | null;
  if (!response.ok || typeof body?.uri !== "string" || !isResolvableIpfs(body.uri)) {
    throw new Error(typeof body?.error === "string" ? body.error : "IPFS upload failed. Nothing was uploaded as a hosted file instead.");
  }
  return body.uri;
}

export async function pinFileToIpfs(supabase: SupabaseClient, file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file, file.name || "upload");
  return pin(supabase, { body: form });
}

export async function pinJsonToIpfs(supabase: SupabaseClient, value: unknown, name: string): Promise<string> {
  return pin(supabase, {
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ json: value, name }),
  });
}

/**
 * Existing image reference -> ipfs://. Already-IPFS passes through;
 * a hosted URL (e.g. an older Supabase upload) is fetched and pinned
 * so republishing never keeps a hosted metadata/image address.
 */
export async function ensureIpfsUri(supabase: SupabaseClient, uri: string): Promise<string> {
  const trimmed = uri.trim();
  if (isResolvableIpfs(trimmed)) return trimmed;
  const response = await fetch(trimmed).catch(() => null);
  if (!response?.ok) throw new Error("Existing image could not be fetched to pin it to IPFS: " + trimmed);
  const blob = await response.blob();
  const name = trimmed.split("/").pop() || "image";
  return pinFileToIpfs(supabase, new File([blob], name, { type: blob.type || "application/octet-stream" }));
}
