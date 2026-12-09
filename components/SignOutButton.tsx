"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export function SignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function signOut() {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/auth/logout", { method: "POST", cache: "no-store" });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.error || "Sign out failed. Please retry.");
      router.replace(payload?.revocationConfirmed === false ? "/sign-in?revocation=unconfirmed" : "/sign-in"); router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Sign out failed. Please retry."); }
    finally { setBusy(false); }
  }
  return <span className="signout-wrap"><button className="quiet-button" type="button" onClick={signOut} disabled={busy}>{busy ? "Signing out…" : "Sign out"}</button>{error ? <span className="form-error" role="alert">{error}</span> : null}</span>;
}
