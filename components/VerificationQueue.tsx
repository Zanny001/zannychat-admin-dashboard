"use client";

import { useCallback, useEffect, useState } from "react";

type Application = {
  application_id: string;
  applicant_id: string;
  applicant_type: "individual" | "business";
  display_name: string;
  legal_name: string;
  business_name: string | null;
  country_code: string;
  website_url: string | null;
  social_links: Record<string, string>;
  statement: string;
  status: string;
  reviewer_notes: string | null;
  submitted_at: string | null;
  created_at: string;
  evidence_count: number;
  total_count: number;
};
type Evidence = { evidenceId: string; kind: string; mimeType: string; byteSize: number; createdAt: string; signedUrl: string | null };

const decisions = [
  { key: "in_review", label: "Start review" },
  { key: "needs_more_info", label: "Request information" },
  { key: "approved", label: "Approve publisher" },
  { key: "rejected", label: "Reject application" },
] as const;

export function VerificationQueue({ canReview = false }: { canReview?: boolean }) {
  const [status, setStatus] = useState("submitted");
  const [applications, setApplications] = useState<Application[]>([]);
  const [selected, setSelected] = useState<Application | null>(null);
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/creator-verification?status=" + encodeURIComponent(status), { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.error || "Could not load verification queue.");
      const rows = Array.isArray(payload?.applications) ? payload.applications : [];
      setApplications(rows);
      setSelected((current) => current ? rows.find((row: Application) => row.application_id === current.application_id) || null : rows[0] || null);
    } catch (e) { setError(e instanceof Error ? e.message : "Verification queue is unavailable."); }
    finally { setLoading(false); }
  }, [status]);

  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  useEffect(() => {
    let active = true;
    async function loadEvidence() {
      if (!selected?.application_id) { setEvidence([]); return; }
      try {
        const response = await fetch("/api/creator-verification?applicationId=" + encodeURIComponent(selected.application_id), { cache: "no-store" });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload?.error || "Could not load evidence.");
        if (active) setEvidence(Array.isArray(payload?.evidence) ? payload.evidence : []);
      } catch (e) { if (active) setError(e instanceof Error ? e.message : "Evidence is unavailable."); }
    }
    void loadEvidence();
    return () => { active = false; };
  }, [selected?.application_id]);

  const review = async (decision: string) => {
    if (!selected || busy || reason.trim().length < 5 || reason.trim().length > 500) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/creator-verification", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId: selected.application_id, decision, reason: reason.trim(), reviewerNotes: notes.trim() || null }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.error || "Could not save review decision.");
      setNotice("Review decision saved and recorded in the platform audit trail.");
      setReason(""); setNotes("");
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Review action failed."); }
    finally { setBusy(false); }
  };

  const formatSize = (bytes: number) => bytes < 1024 * 1024 ? Math.ceil(bytes / 1024) + " KB" : (bytes / (1024 * 1024)).toFixed(1) + " MB";

  return <div className="verification-workspace">
    <div className="verification-toolbar">
      <div><span className="section-kicker">REVIEW QUEUE</span><h2>Publisher applications</h2><p>Identity and business evidence is private. Access is limited to authorized creator-operations staff.</p></div>
      <div className="verification-filter"><label htmlFor="verification-status">Queue status</label><select id="verification-status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="submitted">Submitted</option><option value="in_review">In review</option><option value="needs_more_info">Needs more information</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select><button className="quiet-button" onClick={() => void load()} disabled={loading}>Refresh</button></div>
    </div>
    {error ? <div className="verification-alert error" role="alert">{error}</div> : null}
    {notice ? <div className="verification-alert success" role="status">{notice}</div> : null}
    <div className="verification-grid">
      <section className="verification-list">
        <div className="verification-list-head"><strong>{applications.length} applications</strong><span>{loading ? "Refreshing…" : "Live queue"}</span></div>
        {loading ? <div className="people-empty compact">Loading applications…</div> : applications.length ? applications.map((item) => <button key={item.application_id} className={selected?.application_id === item.application_id ? "verification-row selected" : "verification-row"} onClick={() => setSelected(item)}>
          <span className="verification-row-mark">{item.applicant_type === "business" ? "B" : "C"}</span><span className="verification-row-copy"><strong>{item.display_name}</strong><small>{item.applicant_type} · {item.country_code} · {new Date(item.submitted_at || item.created_at).toLocaleDateString("en-NG")}</small></span><span className="verification-count">{item.evidence_count} files</span>
        </button>) : <div className="people-empty compact"><h3>Queue is clear.</h3><p>No applications currently match this status.</p></div>}
      </section>
      <section className="verification-detail">
        {selected ? <>
          <div className="verification-detail-head"><div><span className="section-kicker">APPLICATION {selected.application_id.slice(0, 8).toUpperCase()}</span><h2>{selected.display_name}</h2><p>{selected.applicant_type === "business" ? selected.business_name || "Business publisher" : "Individual creator"} · {selected.country_code}</p></div><span className="creator-tier">{selected.status.replaceAll("_", " ")}</span></div>
          <div className="verification-facts"><div><small>LEGAL NAME</small><strong>{selected.legal_name}</strong></div><div><small>WEBSITE</small><strong>{selected.website_url ? <a href={selected.website_url} target="_blank" rel="noreferrer">{selected.website_url}</a> : "Not supplied"}</strong></div><div><small>SUBMITTED</small><strong>{selected.submitted_at ? new Date(selected.submitted_at).toLocaleString("en-NG") : "Not submitted"}</strong></div><div><small>APPLICANT ID</small><code>{selected.applicant_id}</code></div></div>
          <div className="verification-statement"><span className="section-kicker">APPLICANT STATEMENT</span><p>{selected.statement}</p></div>
          <div className="verification-evidence"><div className="verification-section-head"><div><span className="section-kicker">PRIVATE EVIDENCE</span><h3>Supporting documents</h3></div><span>{evidence.length} files</span></div>
            {evidence.length ? evidence.map((file) => <div className="verification-file" key={file.evidenceId}><span className="verification-file-icon">▤</span><div><strong>{file.kind.replaceAll("_", " ")}</strong><small>{file.mimeType} · {formatSize(file.byteSize)}</small></div>{file.signedUrl ? <a href={file.signedUrl} target="_blank" rel="noreferrer">Open securely ↗</a> : <span>Unavailable</span>}</div>) : <p className="form-hint">No evidence was returned. Confirm the application record before deciding.</p>}
          </div>
          {canReview && selected.status !== "approved" && selected.status !== "rejected" ? <div className="verification-review">
            <label htmlFor="verification-reason">Review reason (required)</label><textarea id="verification-reason" value={reason} onChange={(e) => setReason(e.target.value)} minLength={5} maxLength={500} placeholder="Record the reason for this decision…" />
            <label htmlFor="verification-notes">Applicant-facing notes (optional)</label><textarea id="verification-notes" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={2000} placeholder="Guidance shown to the applicant when more information is needed…" />
            <div className="verification-actions">{decisions.map((decision) => <button key={decision.key} className={decision.key === "approved" ? "primary-button" : decision.key === "rejected" ? "danger-button" : "quiet-button"} disabled={busy || reason.trim().length < 5} onClick={() => void review(decision.key)}>{busy ? "Saving…" : decision.label}</button>)}</div>
          </div> : <p className="form-hint">{canReview ? "This application has a final decision. A new review requires a separate application." : "Read-only access: you can inspect the application but cannot change its review state."}</p>}
        </> : <div className="people-empty compact"><h3>Select an application.</h3><p>Applicant details and private evidence will appear here.</p></div>}
      </section>
    </div>
  </div>;
}
