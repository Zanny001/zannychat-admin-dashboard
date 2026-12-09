"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function ActivatePolicyButton({ ruleId, disabled = false }: { ruleId: string; disabled?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function activate() {
    const approved = window.confirm("Activate the 75% standard creator policy for new eligible gift earnings? Premium creator tiers remain individually audited. This does not enable withdrawals.");
    if (!approved) return;
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/live-economy/rules/" + encodeURIComponent(ruleId) + "/activate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation: "ACTIVATE_CREATOR_REWARD_RULE" }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.error || "Policy activation failed.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Policy activation failed.");
    } finally { setBusy(false); }
  }
  return <div className="action-stack"><button className="secondary-button" type="button" onClick={activate} disabled={busy || disabled}>{busy ? "Activating…" : disabled ? "Activation blocked pending settlement verification" : "Review and activate"}</button>{error ? <span className="form-error">{error}</span> : null}</div>;
}
