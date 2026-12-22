"use client";

import { useEffect, useState } from "react";
import { LogOut } from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import { supabaseBrowser } from "@/lib/supabase";

/** Shows the signed-in account's email and a sign-out button in the navbar. */
export function AccountBar() {
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    const supabase = supabaseBrowser();
    void supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => sub.subscription.unsubscribe();
  }, []);

  const email = session?.user?.email;
  if (!email) return null;

  return (
    <div className="flex items-center gap-2">
      <span className="hidden max-w-[160px] truncate text-[12px] text-mute lg:block" title={email}>
        {email}
      </span>
      <button
        type="button"
        onClick={() => void supabaseBrowser().auth.signOut()}
        aria-label="Sign out"
        className="focus-ring flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[12px] text-body transition hover:border-line-strong hover:text-paper"
      >
        <LogOut size={12} />
        Sign out
      </button>
    </div>
  );
}
