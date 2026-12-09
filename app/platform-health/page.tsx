import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/auth/admin";
import { SignOutButton } from "@/components/SignOutButton";

type Probe = { status?: string; service?: string; supabaseConfigured?: boolean; supabaseReachable?: boolean; diagnostic?: string; time?: string };
async function probe(url: string): Promise<{ httpOk: boolean; statusCode: number | null; data: Probe | null }> {
  try {
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    const data = await response.json().catch(() => null) as Probe | null;
    return { httpOk: response.ok, statusCode: response.status, data };
  } catch {
    return { httpOk: false, statusCode: null, data: null };
  }
}
function State({ ok, label }: { ok: boolean | null; label: string }) {
  return <span className={ok === null ? "status-tag status-unknown" : ok ? "status-tag" : "status-danger"}>{label}</span>;
}
function time(value?: string) {
  if (!value) return "Not reported";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "Not reported" : parsed.toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" });
}
export default async function PlatformHealthPage() {
  const context = await getAdminContext();
  if (!context.ok) {
    if (context.kind === "unauthenticated") redirect("/sign-in");
    if (context.kind === "forbidden") redirect("/access-denied");
    if (context.kind === "setup") redirect("/setup-required");
    return <main className="auth-page"><section className="auth-card"><h1>Platform health <em>unavailable.</em></h1><p className="hero-copy">{context.message}</p><Link className="primary-button link-button" href="/">Return to overview</Link></section></main>;
  }
  const [live, ready] = await Promise.all([
    probe(context.backendUrl + "/health/live"),
    probe(context.backendUrl + "/health/ready"),
  ]);
  const liveOk = live.httpOk && live.data?.status === "ok";
  const readyOk = ready.httpOk && ready.data?.status === "ready";
  const databaseOk = ready.data?.supabaseReachable === true;
  const lastChecked = time(ready.data?.time || live.data?.time);
  return <main className="shell">
    <aside className="sidebar">
      <Link className="brand" href="/"><span className="brand-mark">♛</span><span><strong>ZannyChat</strong><small>CONTROL ROOM</small></span></Link>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="nav-list" aria-label="Main navigation">
        <Link className="nav-item" href="/"><span>⌂</span> Overview</Link>
        <Link className="nav-item" href="/live-economy"><span>◈</span> LIVE economy</Link>
        <Link className="nav-item active" href="/platform-health"><span>⌘</span> Platform health</Link>
      </nav>
      <div className="sidebar-bottom"><div className="secure-note"><span className="secure-dot" /> Backend-authorized workspace</div><div className="sidebar-foot">Read-only diagnostics</div></div>
    </aside>
    <section className="main-area">
      <header className="topbar"><div className="crumb"><Link href="/">Workspace</Link> <span>/</span> Platform health</div><div className="topbar-right"><span className="staff-email">{context.user.email || "Authorized staff"}</span><SignOutButton /></div></header>
      <div className="content">
        <div className="eyebrow"><span className="eyebrow-line" /> PLATFORM OBSERVABILITY</div>
        <div className="hero-row"><div><h1>Know what is<br /><em>operational.</em></h1><p className="hero-copy">Read-only probes from the live backend. An unavailable probe is never presented as healthy.</p></div></div>
        <section className="connection-banner"><div className="connection-icon">⌘</div><div className="connection-text"><strong>Backend health probes</strong><span>Checks the process liveness endpoint and database-backed readiness endpoint. No private configuration or database records are exposed.</span></div><State ok={liveOk && readyOk} label={liveOk && readyOk ? "HEALTHY" : "DEGRADED"} /></section>
        <div className="section-heading"><div><span className="section-kicker">LIVE PROBES</span><h2>Service status</h2></div><span className="section-meta">LAST CHECK · {lastChecked}</span></div>
        <div className="module-grid health-grid">
          <article className="module-card"><div className="module-top"><span className="module-icon">◉</span><span className="module-index">01</span></div><h3>Backend liveness</h3><p>Confirms the Node service is responding independently of database health.</p><div className="module-bottom"><State ok={liveOk} label={liveOk ? "RESPONDING" : live.statusCode ? "HTTP " + live.statusCode : "UNAVAILABLE"} /></div></article>
          <article className="module-card"><div className="module-top"><span className="module-icon">▤</span><span className="module-index">02</span></div><h3>Database readiness</h3><p>Confirms the backend can execute its bounded Supabase readiness query.</p><div className="module-bottom"><State ok={databaseOk} label={databaseOk ? "REACHABLE" : ready.data ? "NOT READY" : "UNAVAILABLE"} /></div></article>
          <article className="module-card"><div className="module-top"><span className="module-icon">◇</span><span className="module-index">03</span></div><h3>Readiness endpoint</h3><p>Returns healthy only when the database-backed readiness probe succeeds.</p><div className="module-bottom"><State ok={readyOk} label={readyOk ? "READY" : ready.statusCode ? "HTTP " + ready.statusCode : "UNAVAILABLE"} /></div></article>
        </div>
        <section className="surface-card"><span className="section-kicker">SAFE DIAGNOSTICS</span><h3>Readiness details</h3><div className="record-list"><div className="record-row"><div><strong>Supabase configured</strong><span>Backend configuration presence only</span></div><State ok={ready.data?.supabaseConfigured === true ? true : ready.data?.supabaseConfigured === false ? false : null} label={ready.data?.supabaseConfigured === true ? "YES" : ready.data?.supabaseConfigured === false ? "NO" : "UNKNOWN"} /></div><div className="record-row"><div><strong>Supabase reachable</strong><span>Bounded database connectivity probe</span></div><State ok={databaseOk === true ? true : ready.data?.supabaseReachable === false ? false : null} label={databaseOk ? "YES" : ready.data?.supabaseReachable === false ? "NO" : "UNKNOWN"} /></div><div className="record-row"><div><strong>Sanitized diagnostic</strong><span>{ready.data?.diagnostic || "No diagnostic returned; endpoint unavailable or did not include a safe message."}</span></div></div></div></section>
        <p className="form-hint">This page is read-only. It does not restart services, change environment variables, run database migrations or expose secrets.</p>
      </div>
    </section>
  </main>;
}
