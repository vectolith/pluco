"use client";

import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { Lock, Loader2 } from "lucide-react";
import { Logo } from "./logo";
import { supabaseBrowser } from "@/lib/supabase";

type Mode = "signin" | "signup";

/**
 * Account gate: PLUCO is only usable with an account. Visitors who are not signed
 * in see a simple email + password screen instead of the application. Sessions
 * are handled by Supabase Auth.
 */
export function AccountGate({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = supabaseBrowser();
    let live = true;
    const sessionTimeout = window.setTimeout(() => {
      if (live) {
        setError("We couldn't restore your session. Please sign in again.");
        setReady(true);
      }
    }, 8000);

    void supabase.auth
      .getSession()
      .then(({ data, error: sessionError }) => {
        if (!live) return;
        if (sessionError) {
          setError("We couldn't restore your session. Please sign in again.");
        }
        setSession(data.session);
        setReady(true);
      })
      .catch(() => {
        if (!live) return;
        setError("We couldn't restore your session. Please sign in again.");
        setReady(true);
      })
      .finally(() => {
        window.clearTimeout(sessionTimeout);
      });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      if (!live) return;
      setSession(next);
      setReady(true);
      setError(null);
    });

    return () => {
      live = false;
      window.clearTimeout(sessionTimeout);
      sub.subscription.unsubscribe();
    };
  }, []);

  if (session) return <>{children}</>;

  if (!ready) {
    return (
      <div className="grid min-h-screen place-items-center bg-ink text-paper">
        <p className="eyebrow">Checking account…</p>
      </div>
    );
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    const supabase = supabaseBrowser();
    const creds = { email: email.trim(), password };
    try {
      const result =
        mode === "signin"
          ? await supabase.auth.signInWithPassword(creds)
          : await supabase.auth.signUp(creds);
      if (result.error) {
        setError(result.error.message);
        return;
      }
      if (mode === "signup" && !result.data.session) {
        setMessage("Check your email to confirm your account, then sign in.");
        setMode("signin");
      }
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "We couldn't reach the account service. Check your connection and try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-ink px-5 py-16 text-paper">
      <div className="w-full max-w-[420px]">
        <div className="flex justify-center">
          <Logo />
        </div>
        <div className="mt-10 border border-line bg-surface p-8 sm:p-10">
          <p className="eyebrow flex items-center gap-2">
            <Lock size={12} strokeWidth={1.75} /> Your account
          </p>
          <h1 className="mt-4 text-[28px] leading-[1.15]">
            {mode === "signin" ? "Sign in to PLUCO." : "Create your account."}
          </h1>
          <p className="mt-3 text-[13px] leading-6 text-mute">
            {mode === "signin"
              ? "Sign in with your email and password to enter the marketplace."
              : "Create an account with your email and a password. It takes a second."}
          </p>
          <form onSubmit={submit} className="mt-7 grid gap-3">
            <label className="grid gap-1.5 text-[12px] text-mute">
              Email
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="focus-ring h-12 border border-line-strong bg-transparent px-4 text-[14px] text-paper outline-none placeholder:text-faint"
                placeholder="you@example.com"
              />
            </label>
            <label className="grid gap-1.5 text-[12px] text-mute">
              Password
              <input
                type="password"
                required
                minLength={6}
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="focus-ring h-12 border border-line-strong bg-transparent px-4 text-[14px] text-paper outline-none placeholder:text-faint"
                placeholder="At least 6 characters"
              />
            </label>
            <button
              type="submit"
              disabled={busy}
              className="focus-ring mt-2 flex h-12 items-center justify-center gap-2 bg-paper text-[13px] font-medium text-ink transition hover:bg-paper/90 disabled:opacity-60"
            >
              {busy && <Loader2 size={14} className="animate-spin" />}
              {mode === "signin" ? "Sign in" : "Create account"}
            </button>
          </form>
          {message && (
            <p role="status" className="mt-4 text-[12px] leading-6 text-mute">
              {message}
            </p>
          )}
          {error && (
            <p role="alert" className="mt-4 text-[12px] leading-6 text-gold">
              {error}
            </p>
          )}
          <button
            type="button"
            onClick={() => {
              setMode(mode === "signin" ? "signup" : "signin");
              setError(null);
              setMessage(null);
            }}
            className="focus-ring mt-6 border-t border-line pt-5 text-left text-[12px] leading-6 text-faint underline-offset-4 hover:text-paper hover:underline"
          >
            {mode === "signin"
              ? "New to PLUCO? Create an account"
              : "Already have an account? Sign in"}
          </button>
        </div>
      </div>
    </main>
  );
}
