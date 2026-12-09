"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function StandardPolicyForm() {
  const router = useRouter();
  const [clearance, setClearance] = useState("");
  const [minimum, setMinimum] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    const clearanceHours = Number(clearance);
    const minimumWithdrawalMinor = Math.round(Number(minimum) * 100);
    if (!/^\d+$/.test(clearance) || !Number.isInteger(clearanceHours) || clearanceHours < 0 || clearanceHours > 720
        || !/^\d+(\.\d{1,2})?$/.test(minimum) || !Number.isSafeInteger(minimumWithdrawalMinor) || minimumWithdrawalMinor <= 0) {
      setError("Enter an approved clearance period and minimum withdrawal amount.");
      setBusy(false); return;
    }
    try {
      const response = await fetch("/api/live-economy/rules", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ creatorShareBps: 7500, clearanceHours, minimumWithdrawalMinor }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.error || "Policy draft could not be created.");
      setClearance(""); setMinimum("");
      setMessage("Inactive 75% standard policy draft created. It does not affect earnings until activated.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Policy draft could not be created.");
    } finally { setBusy(false); }
  }
  return <form className="admin-form" onSubmit={submit}>
    <div className="fixed-rate"><strong>75% creator</strong><span>25% ZannyChat · Standard rate</span></div>
    <label htmlFor="clearance-hours">Earnings clearance (hours)</label>
    <input id="clearance-hours" type="number" min="0" max="720" step="1" required value={clearance} onChange={(event) => setClearance(event.target.value)} placeholder="Approved hold period" />
    <label htmlFor="minimum-withdrawal">Minimum withdrawal (NGN)</label>
    <input id="minimum-withdrawal" type="number" min="0.01" step="0.01" required value={minimum} onChange={(event) => setMinimum(event.target.value)} placeholder="Approved minimum amount" />
    <button className="primary-button" disabled={busy}>{busy ? "Creating draft…" : "Create inactive standard policy"}</button>
    {error ? <p className="form-error" role="alert">{error}</p> : null}
    {message ? <p className="form-success" role="status">{message}</p> : null}
    <p className="form-hint">A draft is inactive. Activation is a separate, explicit action. No withdrawal or transfer gate is enabled here.</p>
  </form>;
}
