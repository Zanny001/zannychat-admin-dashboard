"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

const tiers = [
  { key: "standard", label: "Standard", share: "75%" },
  { key: "high_performing", label: "Verified high-performing", share: "77%" },
  { key: "elite", label: "Elite", share: "80%" },
] as const;

export function TierAssignmentForm() {
  const router = useRouter();
  const [creatorId, setCreatorId] = useState("");
  const [tierKey, setTierKey] = useState<(typeof tiers)[number]["key"]>("high_performing");
  const [reason, setReason] = useState("");
  const [evidence, setEvidence] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/live-economy/tiers/" + encodeURIComponent(creatorId.trim()), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tierKey, reason, evidenceReference: evidence }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.error || "Creator tier update failed.");
      setCreatorId(""); setReason(""); setEvidence("");
      setMessage("Creator tier updated and written to the audit trail.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Creator tier update failed.");
    } finally { setBusy(false); }
  }

  return <form className="admin-form" onSubmit={submit}>
    <label htmlFor="creator-id">Creator Supabase Auth UUID</label>
    <input id="creator-id" required value={creatorId} onChange={(event) => setCreatorId(event.target.value)} placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" autoCapitalize="none" />
    <label>Creator share tier</label>
    <div className="tier-picker">{tiers.map((tier) => <button type="button" key={tier.key} className={tierKey === tier.key ? "tier-option selected" : "tier-option"} onClick={() => setTierKey(tier.key)} aria-pressed={tierKey === tier.key}><strong>{tier.share}</strong><span>{tier.label}</span></button>)}</div>
    <label htmlFor="tier-reason">Review reason</label>
    <textarea id="tier-reason" required minLength={10} maxLength={500} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Document the business reason for this tier decision." rows={3} />
    <label htmlFor="tier-evidence">Internal evidence reference {tierKey === "standard" ? "(optional)" : "(required)"}</label>
    <input id="tier-evidence" value={evidence} onChange={(event) => setEvidence(event.target.value)} placeholder="CREATOR-REVIEW-2026-014" autoCapitalize="none" />
    <button className="primary-button" disabled={busy}>{busy ? "Saving audited assignment…" : tierKey === "standard" ? "Reset to standard 75%" : "Confirm verified tier"}</button>
    {error ? <p className="form-error" role="alert">{error}</p> : null}
    {message ? <p className="form-success" role="status">{message}</p> : null}
    <p className="form-hint">Premium assignments require a review reason and internal evidence reference. Do not enter identity documents or sensitive personal data.</p>
  </form>;
}
