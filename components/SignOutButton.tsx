"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
export function SignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function signOut() {
    setBusy(true); setError("");
    try {
      const { error: signOutError } = await createSupabaseBrowserClient().auth.signOut();
      if (signOutError) throw signOutError;
      router.replace("/sign-in"); router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Sign out failed. Please retry.");
    } finally { setBusy(false); }
  }
  return <span className="signout-wrap"><button className="quiet-button" type="button" onClick={signOut} disabled={busy}>{busy ? "Signing out…" : "Sign out"}</button>{error ? <span className="form-error" role="alert">{error}</span> : null}</span>;
}
