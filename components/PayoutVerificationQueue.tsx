"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

type Review = {
  creator_id: string;
  verification_status: string;
  verification_provider: string | null;
  verified_at: string | null;
  payout_hold: boolean;
  updated_at: string;
};

export function PayoutVerificationQueue({ reviews, available }: { reviews: Review[]; available: boolean }) {
  const router = useRouter();
  const [decisions, setDecisions] = useState<Record<string, string>>({});
  const [providers, setProviders] = useState<Record<string, string>>({});
  const [references, setReferences] = useState<Record<string, string>>({});
  const [holds, setHolds] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  async function submit(review: Review) {
    const creatorId = review.creator_id;
    const verificationStatus = decisions[creatorId] || (review.verification_status === "unverified" ? "pending" : review.verification_status);
    const verificationProvider = (providers[creatorId] ?? review.verification_provider ?? "").trim();
    const verificationReference = (references[creatorId] ?? "").trim();
    if (verificationStatus === "verified" && (verificationProvider.length < 2 || verificationReference.length < 3)) {
      setNotice({ kind: "error", text: "A verification provider and internal evidence reference are required before marking a creator verified." });
      return;
    }
    setBusy(creatorId);
    setNotice(null);
    try {
      const response = await fetch("/api/live-payout-review/" + encodeURIComponent(creatorId), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          verificationStatus,
          verificationProvider: verificationStatus === "verified" ? verificationProvider : null,
          verificationReference: verificationStatus === "verified" ? verificationReference : null,
          payoutHold: holds[creatorId] ?? review.payout_hold === true,
        }),
      });
      const payload = await response.json().catch(() => ({ error: "The server returned an unreadable response." }));
      if (!response.ok) throw new Error(payload?.error || "Payout verification decision failed.");
      setNotice({ kind: "success", text: "Creator payout-profile decision saved and audited. No transfer was initiated." });
      router.refresh();
    } catch (error) {
      setNotice({ kind: "error", text: error instanceof Error ? error.message : "Payout verification decision failed." });
    } finally {
      setBusy(null);
    }
  }

  return <section className="content-report-console">
    <div className="content-report-head"><div><span className="section-kicker">RESTRICTED FINANCE · CREATOR IDENTITY</span><h2>Payout verification queue</h2><p>Verify a creator only after the external identity and account-holder checks have actually been completed. Record a non-sensitive internal reference, never an identity document, BVN or NIN.</p></div><span className="section-meta">{available ? reviews.length + " REVIEW ITEMS" : "DATA UNAVAILABLE"}</span></div>
    {notice ? <div className={"safety-flash " + notice.kind} role="status">{notice.text}</div> : null}
    {!available ? <div className="safety-empty">The payout verification service is unavailable. No empty-queue claim is made.</div> : reviews.length === 0 ? <div className="safety-empty">No creator payout profiles currently require verification review.</div> : <div className="content-report-list">{reviews.map((review) => {
      const creatorId = review.creator_id;
      const selectedStatus = decisions[creatorId] || (review.verification_status === "unverified" ? "pending" : review.verification_status);
      const selectedProvider = providers[creatorId] ?? review.verification_provider ?? "";
      const selectedReference = references[creatorId] ?? "";
      const selectedHold = holds[creatorId] ?? review.payout_hold === true;
      const ready = selectedStatus !== "verified" || (selectedProvider.trim().length >= 2 && selectedReference.trim().length >= 3);
      return <article className="content-report-card" key={creatorId}>
        <div className="content-report-top"><span className="section-kicker">CREATOR PAYOUT PROFILE</span><span className={"live-room-status " + review.verification_status}>{review.verification_status.toUpperCase()}</span></div>
        <h3>Creator account</h3>
        <div className="content-report-parties"><span>Creator ID: <code>{creatorId}</code></span><span>Last updated: {new Date(review.updated_at).toLocaleString("en-NG")}</span></div>
        {review.verification_provider ? <div className="content-report-closed">Previous provider: {review.verification_provider}{review.verified_at ? " · Verified " + new Date(review.verified_at).toLocaleString("en-NG") : ""}</div> : null}
        <form className="content-report-form" onSubmit={(event) => { event.preventDefault(); void submit(review); }}>
          <label>Verification decision<select value={selectedStatus} onChange={(event) => setDecisions((current) => ({ ...current, [creatorId]: event.target.value }))}><option value="pending">Keep pending</option><option value="verified">Verified</option><option value="rejected">Reject verification</option></select></label>
          <label>Verification provider<input value={selectedProvider} onChange={(event) => setProviders((current) => ({ ...current, [creatorId]: event.target.value }))} maxLength={80} placeholder="Approved verification provider" /></label>
          <label>Internal evidence reference<input value={selectedReference} onChange={(event) => setReferences((current) => ({ ...current, [creatorId]: event.target.value }))} maxLength={200} placeholder="Non-sensitive case or provider reference" /></label>
          <label className="review-hold-toggle"><input type="checkbox" checked={selectedHold} onChange={(event) => setHolds((current) => ({ ...current, [creatorId]: event.target.checked }))} /> Keep creator withdrawals on hold</label>
          <button className="quiet-button" type="submit" disabled={busy === creatorId || !ready}>{busy === creatorId ? "Saving audited decision…" : "Save verification decision"}</button>
          <p className="form-hint">Verified status requires both provider and evidence reference. Keeping the hold enabled prevents this review from making the creator payout-eligible.</p>
        </form>
      </article>;
    })}</div>}
  </section>;
}
