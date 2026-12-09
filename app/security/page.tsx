import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/auth/admin";
import { AdminShell } from "@/components/AdminShell";

type SecurityPosture = {
  generated_at: string;
  rls: {
    enabled_tables: number;
    without_policy_tables: number;
    public_without_policy_tables: number;
    private_without_policy_tables: number;
    without_policy_with_client_grants: number;
  };
  functions: {
    security_definer_authenticated: number;
    security_definer_anon: number;
    security_definer_unpinned_search_path: number;
  };
  schema_privileges: { anon_can_create_in_public: boolean; authenticated_can_create_in_public: boolean };
  staff: { enabled: number; disabled: number; enabled_roles: number };
  sessions: { active: number; revoked: number; latest_activity_at: string | null };
  audit: { successful_actions_7d: number; unsuccessful_actions_7d: number; latest_event_at: string | null };
};
type PostureResponse = { posture?: SecurityPosture | null; observedAt?: string };

const count = (value: number | null | undefined) => value === null || value === undefined || !Number.isFinite(Number(value)) ? "—" : Number(value).toLocaleString("en-NG");
const time = (value: string | null | undefined) => value ? new Date(value).toLocaleString("en-NG") : "No recorded activity";

function Metric({ label, value, detail, tone = "neutral" }: { label: string; value: string; detail: string; tone?: "neutral" | "good" | "warning" }) {
  return <article className={"ops-metric-card security-metric " + tone}><span>{label}</span><strong>{value}</strong><small>{detail}</small></article>;
}

async function loadPosture(url: string, token: string): Promise<PostureResponse | null> {
  try {
    const response = await fetch(url + "/admin/platform/security/posture", {
      headers: { Authorization: "Bearer " + token },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return null;
    return await response.json() as PostureResponse;
  } catch { return null; }
}

export default async function SecurityPosturePage() {
  const context = await getAdminContext();
  if (!context.ok) {
    if (context.kind === "unauthenticated") redirect("/sign-in");
    if (context.kind === "forbidden") redirect("/access-denied");
    if (context.kind === "setup") redirect("/setup-required");
    return <main className="auth-page"><section className="auth-card"><span className="eyebrow">SERVICE UNAVAILABLE</span><h1>Security posture<br/><em>is paused.</em></h1><p className="hero-copy">{context.message}</p><Link className="primary-button link-button" href="/sign-in">Try again</Link></section></main>;
  }
  if (!context.permissions.includes("platform.security.read")) redirect("/access-denied");
  const response = await loadPosture(context.backendUrl, context.accessToken);
  const data = response?.posture || null;
  const observedAt = response?.observedAt || data?.generated_at;

  return <AdminShell email={context.user.email} permissions={context.permissions} active="/security" breadcrumb="Security posture">
    <div className="people-heading"><div><span className="eyebrow"><span className="eyebrow-line"/> SECURITY & GOVERNANCE</span><h1>Security <em>posture.</em></h1><p className="hero-copy">Database access boundaries, privileged function exposure, administrator sessions and audit activity in one verified view.</p></div><div className="people-heading-meta"><span className="section-kicker">POSTURE SNAPSHOT</span><span className="section-meta">{observedAt ? "OBSERVED · " + new Date(observedAt).toLocaleTimeString("en-NG") : "NO VERIFIED SNAPSHOT"}</span></div></div>
    {!data ? <div className="people-empty"><h3>Security posture could not be loaded.</h3><p>Check the platform.security.read permission, backend deployment and migration history. No estimated security status is shown.</p></div> : <>
      <section className="people-results"><div className="people-results-head"><div><span className="section-kicker">DATABASE ACCESS BOUNDARIES</span><h2>Row-level security and grants</h2><p>Tables with RLS enabled and no policies are locked by default. The key check is whether untrusted client roles have direct grants.</p></div><span className="section-meta">{count(data.rls.enabled_tables)} RLS-ENABLED TABLES</span></div>
        <div className="ops-metric-grid">
          <Metric label="RLS-ENABLED TABLES" value={count(data.rls.enabled_tables)} detail="Public and private base tables"/>
          <Metric label="RLS WITHOUT POLICIES" value={count(data.rls.without_policy_tables)} detail={count(data.rls.public_without_policy_tables)+" public · "+count(data.rls.private_without_policy_tables)+" private tables"}/>
          <Metric label="NO-POLICY TABLES WITH CLIENT GRANTS" value={count(data.rls.without_policy_with_client_grants)} detail="Anon/authenticated direct grants" tone={data.rls.without_policy_with_client_grants===0?"good":"warning"}/>
          <Metric label="CLIENT CREATE IN PUBLIC SCHEMA" value={data.schema_privileges.anon_can_create_in_public||data.schema_privileges.authenticated_can_create_in_public?"Enabled":"Disabled"} detail="Anon and authenticated schema CREATE privileges" tone={data.schema_privileges.anon_can_create_in_public||data.schema_privileges.authenticated_can_create_in_public?"warning":"good"}/>
        </div>
      </section>
      <section className="people-results"><div className="people-results-head"><div><span className="section-kicker">PRIVILEGED DATABASE FUNCTIONS</span><h2>Security-definer exposure</h2><p>Counts are a review inventory, not an automatic vulnerability verdict. Client-facing functions were checked for explicit user, ownership and conversation-membership validation.</p></div><span className="section-meta">FUNCTION EXECUTION BOUNDARIES</span></div>
        <div className="ops-metric-grid">
          <Metric label="AUTHENTICATED-EXECUTABLE" value={count(data.functions.security_definer_authenticated)} detail="Security-definer functions available to signed-in clients"/>
          <Metric label="ANONYMOUS-EXECUTABLE" value={count(data.functions.security_definer_anon)} detail="Security-definer functions available to anon" tone={data.functions.security_definer_anon===0?"good":"warning"}/>
          <Metric label="UNPINNED SEARCH PATH" value={count(data.functions.security_definer_unpinned_search_path)} detail="Authenticated-executable security-definer functions" tone={data.functions.security_definer_unpinned_search_path===0?"good":"warning"}/>
        </div>
      </section>
      <section className="people-results"><div className="people-results-head"><div><span className="section-kicker">ADMINISTRATOR ACCESS</span><h2>Staff and sessions</h2></div><span className="section-meta">CURRENT DATABASE STATE</span></div>
        <div className="ops-metric-grid">
          <Metric label="ENABLED STAFF" value={count(data.staff.enabled)} detail={count(data.staff.enabled_roles)+" enabled role types"}/>
          <Metric label="DISABLED STAFF" value={count(data.staff.disabled)} detail="Staff accounts disabled by governance" tone={data.staff.disabled===0?"neutral":"warning"}/>
          <Metric label="ACTIVE ADMIN SESSIONS" value={count(data.sessions.active)} detail="Not revoked and not expired"/>
          <Metric label="REVOKED ADMIN SESSIONS" value={count(data.sessions.revoked)} detail="Revocation records retained"/>
        </div>
        <div className="security-detail-row"><span>Latest admin session activity</span><strong>{time(data.sessions.latest_activity_at)}</strong></div>
        <div className="security-links"><Link href="/security/sessions">Manage administrator sessions ↗</Link><Link href="/staff">Review staff permissions ↗</Link></div>
      </section>
      <section className="people-results"><div className="people-results-head"><div><span className="section-kicker">AUDIT TRAIL</span><h2>Administrative activity</h2><p>Audit records are append-only and the summary counts successful and unsuccessful outcomes.</p></div><span className="section-meta">LAST 7 DAYS</span></div>
        <div className="ops-metric-grid">
          <Metric label="SUCCESSFUL ADMIN ACTIONS" value={count(data.audit.successful_actions_7d)} detail="Recorded successful audit events"/>
          <Metric label="UNSUCCESSFUL ADMIN ACTIONS" value={count(data.audit.unsuccessful_actions_7d)} detail="Denied or failed audit outcomes" tone={data.audit.unsuccessful_actions_7d===0?"good":"warning"}/>
        </div>
        <div className="security-detail-row"><span>Latest audit event</span><strong>{time(data.audit.latest_event_at)}</strong></div>
        <div className="security-links"><Link href="/audit">Open full audit log ↗</Link></div>
      </section>
    </>}
    <section className="people-results security-auth-panel"><div className="people-results-head"><div><span className="section-kicker">SUPABASE AUTH HARDENING</span><h2>Password security setting</h2><p>Auth settings are managed outside Postgres and are not inferred from database policies.</p></div><span className="section-meta">EXTERNAL CONTROL</span></div>
      <div className="security-auth-warning"><span>ADVISOR FINDING</span><strong>Leaked password protection is currently reported as disabled.</strong><p>Supabase Auth can reject passwords found in known breach datasets. This feature is available on the Pro plan and above; check your project plan before changing it.</p><a href="https://supabase.com/dashboard/project/vithpppgyjmazxvogvno/auth/providers" target="_blank" rel="noreferrer">Open Supabase Auth settings ↗</a> <a href="https://supabase.com/docs/guides/auth/password-security" target="_blank" rel="noreferrer">Read password security guidance ↗</a></div>
      <p className="form-hint">This Auth finding is from the latest Supabase Security Advisor scan. Re-run the advisor after changing the setting to refresh the finding.</p>
    </section>
    <footer className="page-footer"><span>© ZannyChat · Security & Governance</span><span>DATABASE-DERIVED · PERMISSION-GATED · AUDITED READ</span></footer>
  </AdminShell>;
}
