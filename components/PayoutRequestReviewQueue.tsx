"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Payout = {
  id: string;
  creator_id: string;
  amount_minor: number;
  currency: string;
  status: string;
  review_status: string;
  requested_at: string;
  beneficiary: {
    bank_name: string | null;
    account_name: string | null;
    account_last4: string | null;
    bank_code: string | null;
  } | null;
};

function formatAmount(amountMinor: number, currency: string) {
  if (!Number.isSafeInteger(amountMinor) || amountMinor < 0) return "—";
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: currency || "NGN" }).format(amountMinor / 100);
}

export function PayoutRequestReviewQueue({ payouts, available }: { payouts: Payout[]; available: boolean }) {
  const router = useRouter();
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  async function decide(payout: Payout, decision: "approve" | "reject") {
    const reason = (reasons[payout.id] || "").trim();
    if (reason.length < 10 || reason.length > 500) {
      setNotice({ kind: "error", text: "Enter a 10–500 character reason for this payout decision." });
      return;
    }
    const confirmed = window.confirm(
      decision === "approve"
        ? "Approve and submit this exact reserved withdrawal to ZannyPay?"
        : "Reject this withdrawal and release the creator's reserved earnings?",
    );
    if (!confirmed) return;

    setBusy(payout.id);
    setNotice(null);
    try {
      const response = await fetch("/api/live-payout-review/payouts/" + encodeURIComponent(payout.id), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, reason }),
      });
      const payload = await response.json().catch(() => ({ error: "The server returned an unreadable response." }));
      if (!response.ok) throw new Error(payload?.error || "The payout decision could not be saved.");
      setNotice({
        kind: "success",
        text: decision === "reject"
          ? "Withdrawal rejected. Its reservation has been released and the decision audited."
          : payload?.payout?.submissionBlocked
            ? "Withdrawal approved, but ZannyPay is not enabled. No transfer was submitted; the payout remains held safely."
            : payload?.payout?.reconciliationPending
              ? "Withdrawal approved. ZannyPay confirmation is pending reconciliation."
              : "Withdrawal approved and submitted to ZannyPay.",
      });
      router.refresh();
    } catch (error) {
      setNotice({ kind: "error", text: error instanceof Error ? error.message : "The payout decision could not be saved." });
    } finally {
      setBusy(null);
    }
  }

  return <section className="content-report-console">
    <div className="content-report-head">
      <div>
        <span className="section-kicker">RESTRICTED FINANCE · WITHDRAWAL CONTROL</span>
        <h2>Creator withdrawal approvals</h2>
        <p>Review the reserved amount and masked beneficiary details. Approval submits the same payout ID and amount to ZannyPay; rejection cancels the request and releases the creator&apos;s reservation.</p>
      </div>
      <span className="section-meta">{available ? payouts.length + " PENDING PAYOUTS" : "DATA UNAVAILABLE"}</span>
    </div>
    {notice ? <div className={"safety-flash " + notice.kind} role="status">{notice.text}</div> : null}
    {!available ? <div className="safety-empty">The withdrawal approval service is unavailable. No empty-queue claim is made.</div>
      : payouts.length === 0 ? <div className="safety-empty">No creator withdrawals are currently awaiting finance approval.</div>
      : <div className="content-report-list">{payouts.map((payout) => <article className="content-report-card" key={payout.id}>
        <div className="content-report-top">
          <span className="section-kicker">ZANNYPAY CREATOR PAYOUT</span>
          <span className="live-room-status pending">AWAITING REVIEW</span>
        </div>
        <h3>{formatAmount(payout.amount_minor, payout.currency)}</h3>
        <div className="content-report-parties">
          <span>Creator ID: <code>{payout.creator_id}</code></span>
          <span>Requested: {new Date(payout.requested_at).toLocaleString("en-NG")}</span>
        </div>
        <div className="content-report-closed">
          {payout.beneficiary?.bank_name || "Verified bank account"} · {payout.beneficiary?.account_name || "Account name unavailable"} · ending {payout.beneficiary?.account_last4 || "----"}
        </div>
        <form className="content-report-form" onSubmit={(event) => { event.preventDefault(); void decide(payout, "approve"); }}>
          <label>Audited decision reason<textarea value={reasons[payout.id] || ""} onChange={(event) => setReasons((current) => ({ ...current, [payout.id]: event.target.value }))} maxLength={500} minLength={10} rows={3} placeholder="Record the evidence and control checks supporting this decision." required /></label>
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <button className="quiet-button" style={{ flex: 1 }} type="button" disabled={busy === payout.id || (reasons[payout.id] || "").trim().length < 10} onClick={() => void decide(payout, "reject")}>{busy === payout.id ? "Saving audited decision…" : "Reject & release reservation"}</button>
            <button className="primary-button" style={{ flex: 1 }} type="submit" disabled={busy === payout.id || (reasons[payout.id] || "").trim().length < 10}>{busy === payout.id ? "Submitting…" : "Approve & submit to ZannyPay"}</button>
          </div>
          <p className="form-hint">The system prevents self-review, duplicate decisions and direct wallet transfers. Every decision is recorded in an append-only audit.</p>
        </form>
      </article>)}</div>}
  </section>;
}
