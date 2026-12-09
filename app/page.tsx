import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/auth/admin";
import { AdminShell } from "@/components/AdminShell";

type Probe = { status?: string; supabaseReachable?: boolean; time?: string; diagnostic?: string };
type Overview = { observedAt?: string; metrics?: { registeredUsers?: { value: number | null; available: boolean; label: string }; reportsReceived?: { value: number | null; available: boolean; label: string } } };
async function probe(url: string): Promise<Probe | null> {
  try {
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!response.ok) return null;
    return await response.json() as Probe;
  } catch { return null; }
}
async function overview(url: string, token: string): Promise<Overview | null> {
  try {
    const response = await fetch(url + "/admin/platform/overview", { headers: { Authorization: "Bearer " + token }, cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!response.ok) return null;
    return await response.json() as Overview;
  } catch { return null; }
}
function State({ ok, label }: { ok: boolean | null; label: string }) {
  return <span className={ok === true ? "state-pill state-good" : ok === false ? "state-pill state-bad" : "state-pill state-unknown"}><i />{label}</span>;
}
const modules = [
  { icon: "♙", title: "People directory", desc: "Search platform accounts with bounded profile fields and pagination.", href: "/people", state: "CONNECTED", tone: "good" },
  { icon: "✧", title: "Creator operations", desc: "Creator identity, LIVE activity, stream history and assigned tier.", href: "/creators", state: "CONNECTED", tone: "good" },
  { icon: "◇", title: "Trust & Safety", desc: "Report intake, tracked investigations, reasons and private case notes.", href: "/safety", state: "CONNECTED", tone: "good" },
  { icon: "▣", title: "Channels & content", desc: "Channel inventory, post and comment reports, audited review decisions.", href: "/content", state: "CONNECTED", tone: "good" },
  { icon: "◉", title: "LIVE operations", desc: "Room inventory, creator activity, active participants and room reports.", href: "/live-operations", state: "CONNECTED", tone: "good" },
  { icon: "◌", title: "Calls & realtime", desc: "Direct and group call lifecycle, participant presence and call history.", href: "/calls-operations", state: "CONNECTED", tone: "good" },
  { icon: "◈", title: "LIVE economy", desc: "Creator share policy, tiers, ledger integrity and reconciliation.", href: "/live-economy", state: "CONNECTED", tone: "good" },
  { icon: "◉", title: "Platform health", desc: "Backend liveness and database-backed readiness diagnostics.", href: "/platform-health", state: "CONNECTED", tone: "good" },
  { icon: "⌗", title: "Platform analytics", desc: "Verified user activity, messaging, calls, LIVE, finance, support and safety aggregates.", href: "/analytics", state: "CONNECTED", tone: "good" },
  { icon: "⌁", title: "Audit trail", desc: "Append-only administrator access and operational read history.", href: "/audit", state: "CONNECTED", tone: "good" },
  { icon: "♧", title: "Staff access", desc: "Role-based permissions, operator status and audited role changes.", href: "/staff", state: "CONNECTED", tone: "good" },
  { icon: "⛨", title: "Security posture", desc: "Review RLS isolation, database grants, privileged functions, administrator sessions and audit health.", href: "/security", state: "CONNECTED", tone: "good" },
  { icon: "◷", title: "Admin sessions", desc: "Review active administrator sessions and revoke untrusted access.", href: "/security/sessions", state: "CONNECTED", tone: "good" },
  { icon: "▤", title: "Support centre", desc: "Customer cases, staff assignment, audited replies and internal notes.", href: "/support", state: "CONNECTED", tone: "good" },
];
const permissionByModule: Record<string,string> = {
  "/people":"people.read","/creators":"creators.read","/safety":"safety.read","/content":"content.read",
  "/live-operations":"live.rooms.read","/calls-operations":"calls.read","/live-economy":"finance.economy.read",
  "/platform-health":"platform.health.read","/analytics":"platform.analytics.read","/audit":"platform.audit.read","/staff":"platform.staff.read",
  "/security":"platform.security.read","/security/sessions":"platform.security.sessions.read","/support":"support.read",
};
const roadmap = [
  ["▣", "Community campaigns", "Editorial placements, announcements and audience delivery analytics."],
  ["⌖", "Advanced security", "MFA, step-up verification, access reviews and incident response."],
];
export default async function Home() {
  const context = await getAdminContext();
  if (!context.ok) {
    if (context.kind === "unauthenticated") redirect("/sign-in");
    if (context.kind === "forbidden") redirect("/access-denied");
    if (context.kind === "setup") redirect("/setup-required");
    return <main className="auth-page"><section className="auth-card"><span className="brand-mark">♛</span><span className="eyebrow">SERVICE UNAVAILABLE</span><h1>Secure access<br /><em>is paused.</em></h1><p className="hero-copy">{context.message}</p><Link className="primary-button link-button" href="/sign-in">Try again</Link></section></main>;
  }
  const [live, ready, platformOverview] = await Promise.all([
    probe(context.backendUrl + "/health/live"),
    probe(context.backendUrl + "/health/ready"),
    overview(context.backendUrl, context.accessToken),
  ]);
  const backendOk = live?.status === "ok";
  const databaseOk = ready?.supabaseReachable === true;
  const checkedAt = ready?.time || live?.time;
  const visibleModules = modules.filter(item => context.permissions.includes(permissionByModule[item.href] || "platform.overview.read"));
  return <AdminShell email={context.user.email} permissions={context.permissions} active="/" breadcrumb="Overview">
    <div className="command-heading">
      <div><div className="eyebrow"><span className="eyebrow-line" /> ZANNYCHAT PLATFORM OPERATIONS</div><h1>Command <em>centre.</em></h1><p className="hero-copy">A live operational view of the services, experiences and controls behind ZannyChat.</p></div>
      <div className="command-seal" aria-hidden="true"><span>♛</span><small>CONTROL<br/>WITH CLARITY</small></div>
    </div>
    <section className="command-status-strip">
      <div className="status-strip-copy"><span className="section-kicker">PLATFORM PULSE</span><strong>Production service checks</strong><small>{checkedAt ? "Last backend check: " + new Date(checkedAt).toLocaleString() : "The backend did not provide a check timestamp."}</small></div>
      <div className="status-strip-item"><span>Backend process</span><State ok={live ? backendOk : null} label={live ? backendOk ? "OPERATIONAL" : "DEGRADED" : "UNAVAILABLE"} /></div>
      <div className="status-strip-item"><span>Database readiness</span><State ok={ready ? databaseOk : null} label={ready ? databaseOk ? "REACHABLE" : "NOT READY" : "UNAVAILABLE"} /></div>
      <div className="status-strip-item"><span>Admin session</span><State ok={true} label="VERIFIED" /></div>
    </section>
    <div className="section-heading command-section-heading"><div><span className="section-kicker">PLATFORM SNAPSHOT</span><h2>Verified platform totals</h2></div><span className="section-meta">{platformOverview?.observedAt ? "OBSERVED · " + new Date(platformOverview.observedAt).toLocaleTimeString("en-NG") : "DATA SOURCE UNAVAILABLE"}</span></div>
    <div className="metric-grid command-metrics">
      {(["registeredUsers", "reportsReceived"] as const).map(key => {
        const metric = platformOverview?.metrics?.[key];
        return <article className="metric command-metric" key={key}><span>{metric?.label || (key === "registeredUsers" ? "Registered users" : "Reports received")}</span><strong>{metric?.available && typeof metric.value === "number" ? metric.value.toLocaleString("en-NG") : "Unavailable"}</strong><small>{metric?.available ? "Exact database aggregate" : "No verified value returned"}</small></article>;
      })}
    </div>
    <div className="section-heading command-section-heading"><div><span className="section-kicker">OPERATIONAL WORKSPACE</span><h2>Connected systems</h2></div><span className="section-meta">LIVE BACKEND DATA · NO MOCK METRICS</span></div>
    <div className="command-module-grid">{visibleModules.map((item,index)=><Link className="command-module-card" href={item.href} key={item.href}><div className="command-module-top"><span className="command-module-icon">{item.icon}</span><span className="module-index">{String(index+1).padStart(2,"0")} / {String(visibleModules.length).padStart(2,"0")}</span></div><div><span className="module-live-label"><i />{item.state}</span><h3>{item.title}</h3><p>{item.desc}</p></div><span className="command-module-open">OPEN MODULE <b>↗</b></span></Link>)}</div>
    <div className="section-heading command-section-heading"><div><span className="section-kicker">PLATFORM-WIDE COVERAGE</span><h2>Operations domains</h2></div><span className="section-meta">CAPABILITY BUILDOUT</span></div>
    <div className="roadmap-grid">{roadmap.map(([icon,title,desc],index)=><article className="roadmap-card" key={title}><div className="roadmap-card-top"><span className="roadmap-icon">{icon}</span><span className="roadmap-number">{String(index+visibleModules.length+1).padStart(2,"0")}</span></div><h3>{title}</h3><p>{desc}</p><span className="roadmap-status">NOT YET CONNECTED <i /></span></article>)}</div>
    <section className="command-principles"><div><span className="section-kicker">NON-NEGOTIABLE STANDARD</span><h2>Operational truth.<br/><em>Accountable action.</em></h2></div><p>Every metric must have a real source. Every administrative action must be authorized by the backend, capture a reason where appropriate, and leave an auditable outcome. Sensitive finance, safety and staff permissions remain separated.</p></section>
    <footer className="page-footer"><span>© ZannyChat · Platform Control Room</span><span>CROWN AURORA · SECURE OPERATIONS</span></footer>
  </AdminShell>;
}
