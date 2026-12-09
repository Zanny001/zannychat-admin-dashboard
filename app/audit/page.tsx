import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/auth/admin";
import { readBackendJson } from "@/lib/backend/read";
import { AdminShell } from "@/components/AdminShell";

type AuditEvent = { id: string; actor_id: string; action: string; target_type: string; target_id: string | null; reason: string | null; request_id: string | null; outcome: "success" | "failure" | "denied"; metadata: Record<string, unknown>; created_at: string };
type AuditResponse = { events?: AuditEvent[]; pagination?: { limit: number; offset: number }; observedAt?: string };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ACTION = /^[a-z0-9][a-z0-9._-]{0,119}$/;

export default async function AuditPage({ searchParams }: { searchParams: Promise<{ actorId?: string; action?: string; offset?: string }> }) {
  const context = await getAdminContext();
  if (!context.ok) {
    if (context.kind === "unauthenticated") redirect("/sign-in");
    if (context.kind === "forbidden") redirect("/access-denied");
    if (context.kind === "setup") redirect("/setup-required");
    return <main className="auth-page"><section className="auth-card"><h1>Audit history <em>unavailable.</em></h1><p className="hero-copy">{context.message}</p><Link className="primary-button link-button" href="/">Return to command centre</Link></section></main>;
  }
  const params = await searchParams;
  const actorId = typeof params.actorId === "string" && UUID.test(params.actorId) ? params.actorId : "";
  const action = typeof params.action === "string" && ACTION.test(params.action) ? params.action : "";
  const rawOffset = Number(params.offset || 0);
  const offset = Number.isInteger(rawOffset) && rawOffset >= 0 && rawOffset <= 10000 ? rawOffset : 0;
  const query = new URLSearchParams({ limit: "50", offset: String(offset) });
  if (actorId) query.set("actorId", actorId);
  if (action) query.set("action", action);
  const result = await readBackendJson<AuditResponse>(context.backendUrl, context.accessToken, "/admin/platform/audit?" + query.toString());
  const events = result?.events || [];
  const previous = offset > 0 ? "/audit?" + new URLSearchParams({ actorId, action, offset: String(Math.max(0, offset - 50)) }).toString() : null;
  const next = events.length === 50 ? "/audit?" + new URLSearchParams({ actorId, action, offset: String(offset + 50) }).toString() : null;

  return <AdminShell email={context.user.email} permissions={context.permissions} active="/audit" breadcrumb="Audit trail">
    <div className="audit-heading">
      <div><div className="eyebrow"><span className="eyebrow-line" /> GOVERNANCE & ACCOUNTABILITY</div><h1>Audit <em>trail.</em></h1><p className="hero-copy">An append-only record of platform administrator access and operational reads. Financial and enforcement actions will be added with their own approval workflows.</p></div>
      <div className="audit-seal"><span>⌁</span><small>IMMUTABLE<br/>HISTORY</small></div>
    </div>
    <section className="audit-filter-panel">
      <div><span className="section-kicker">AUDIT SEARCH</span><h2>Filter recorded activity</h2><p>Filter by administrator UUID or exact action code. No audit records can be edited from this screen.</p></div>
      <form className="audit-filters" action="/audit" method="get">
        <label>Administrator UUID<input name="actorId" defaultValue={actorId} placeholder="Optional staff UUID"/></label>
        <label>Action code<input name="action" defaultValue={action} placeholder="e.g. platform.users.search"/></label>
        <button className="primary-button" type="submit">Apply filters</button>
      </form>
    </section>
    {result === null ? <section className="audit-empty"><span className="section-kicker">AUDIT SOURCE UNAVAILABLE</span><h3>History could not be loaded.</h3><p>No empty history is assumed. Check backend audit storage and platform access, then retry.</p></section>
      : <section className="audit-results">
        <div className="audit-results-head"><div><span className="section-kicker">RECORDED EVENTS</span><h2>{events.length.toLocaleString("en-NG")} events in this view</h2></div><span className="section-meta">{result.observedAt ? "READ " + new Date(result.observedAt).toLocaleTimeString("en-NG") : "TIME UNKNOWN"}</span></div>
        {events.length === 0 ? <div className="audit-empty compact"><h3>No events match these filters.</h3><p>Clear filters or check again after platform activity is recorded.</p></div> : <div className="audit-event-list">{events.map(event => <article className="audit-event" key={event.id}>
          <div className="audit-event-main"><div className="audit-event-top"><strong>{event.action}</strong><span className={"audit-outcome " + event.outcome}>{event.outcome.toUpperCase()}</span></div><div className="audit-event-target">{event.target_type}{event.target_id ? " · " + event.target_id : ""}</div>{event.reason ? <p>{event.reason}</p> : null}<div className="audit-event-meta"><span>Actor <code title={event.actor_id}>{event.actor_id.slice(0,8)}…{event.actor_id.slice(-4)}</code></span><span>{new Date(event.created_at).toLocaleString("en-NG")}</span>{event.request_id ? <span>Request <code title={event.request_id}>{event.request_id.slice(0,8)}…</code></span> : null}</div></div>
          <details className="audit-event-details"><summary>Metadata</summary><pre>{JSON.stringify(event.metadata || {}, null, 2)}</pre></details>
        </article>)}</div>}
        <div className="people-pagination"><span>Showing {offset + 1}–{offset + events.length}</span><div>{previous ? <Link className="quiet-button" href={previous}>Previous</Link> : <span className="quiet-button disabled">Previous</span>}{next ? <Link className="quiet-button" href={next}>Next</Link> : <span className="quiet-button disabled">Next</span>}</div></div>
      </section>}
    <section className="people-guardrail"><span className="section-kicker">INTEGRITY GUARANTEE</span><p>Audit events are stored in a private schema, with row-level security enabled, service-role-only access and database-level protection against update or deletion. The browser receives only the records authorized by the platform-admin backend.</p></section>
  </AdminShell>;
}
