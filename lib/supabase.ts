"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const FALLBACK_URL = "https://yoobqiijmwgfwxfxftsl.supabase.co";
const FALLBACK_KEY = "sb_publishable_3UpAOf75VnHjdlQFsnBMNQ_5CHWFVdW";

let client: SupabaseClient | null = null;

/** Browser Supabase client for PLUCO accounts (email + password). */
export function supabaseBrowser(): SupabaseClient {
  if (!client) {
    client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || FALLBACK_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || FALLBACK_KEY,
    );
  }
  return client;
}
