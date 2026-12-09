"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
export function SignInForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim(), password }), cache: "no-store" });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.error || "Administrator sign-in could not be completed.");
      setPassword(""); router.replace("/"); router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Sign-in could not be completed."); }
    finally { setBusy(false); }
  }
  return <form className="auth-form" onSubmit={submit}>
    <label htmlFor="email">Administrator email</label>
    <input id="email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
    <label htmlFor="password">Administrator password</label>
    <input id="password" type="password" autoComplete="current-password" minLength={16} required value={password} onChange={(event) => setPassword(event.target.value)} />
    {error ? <p className="form-error" role="alert">{error}</p> : null}
    <button className="primary-button" disabled={busy}>{busy ? "Verifying administrator…" : "Sign in securely"}</button>
    <p className="form-hint">Dedicated admin credentials. Your ZannyChat or Supabase password is not used.</p>
  </form>;
}
