import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/auth/admin";
import { readBackendJson } from "@/lib/backend/read";
import { SignOutButton } from "@/components/SignOutButton";
import { TierAssignmentForm } from "@/components/TierAssignmentForm";
import { StandardPolicyForm } from "@/components/StandardPolicyForm";
import { ActivatePolicyButton } from "@/components/ActivatePolicyButton";

type Rule = { id: string; creator_share_bps: number; clearance_hours: number; minimum_withdrawal_minor: number; is_active: boolean; created_at: string };
type Assignment = { creator_id: string; tier_key: string; creator_share_bps: number; reason: string; evidence_reference: string; updated_at: string };
type Audit = { id: string; creator_id: string; admin_id: string; action: string; previous_tier_key: string; new_tier_key: string; creator_share_bps: number; reason: string; created_at: string };
type Reconciliation = { healthy?: boolean; issueCount?: number; riskClear?: boolean; recordCounts?: Record<string, number>; configuration?: Record<string, number> };
const tierName = (key: string) => key === "elite" ? "Elite" : key === "high_performing" ? "Verified high-performing" : key === "legacy" ? "Historical policy" : "Standard";
const naira = (minor: number) => Number.isSafeInteger(Number(minor)) ? "₦" + (Number(minor) / 100).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "—";

export default async function LiveEconomyPage() {
  const context = await getAdminContext();
  if (!context.ok) {
    if (context.kind === "unauthenticated") redirect("/sign-in");
    if (context.kind === "forbidden") redirect("/access-denied");
    if (context.kind === "setup") redirect("/setup-required");
    return <main className="auth-page"><section className="auth-card"><h1>LIVE economy <em>unavailable.</em></h1><p className="hero-copy">{context.message}</p><Link className="primary-button link-button" href="/">Return to overview</Link></section></main>;
  }

  const [rulesData, tiersData, auditData, reconciliationData] = await Promise.all([
    readBackendJson<{ rules?: Rule[]; activationReady?: boolean }>(context.backendUrl, context.accessToken, "/live/admin/reward-policy/rules"),
    readBackendJson<{ assignments?: Assignment[] }>(context.backendUrl, context.accessToken, "/live/admin/reward-policy/tiers"),
    readBackendJson<{ audit?: Audit[] }>(context.backendUrl, context.accessToken, "/live/admin/reward-policy/tiers/audit"),
    readBackendJson<{ reconciliation?: Reconciliation; runtimeConfiguration?: Record<string, boolean> }>(context.backendUrl, context.accessToken, "/live/admin/economy-reconciliation"),
  ]);
  const rules = rulesData?.rules || [];
  const assignments = tiersData?.assignments || [];
  const audit = auditData?.audit || [];
  const activationReady = rulesData?.activationReady === true;
  const reconciliation = reconciliationData?.reconciliation;

  return <main className="shell">
    <aside className="sidebar">
      <Link className="brand" href="/"><span className="brand-mark">♛</span><span><strong>ZannyChat</strong><small>CONTROL ROOM</small></span></Link>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="nav-list" aria-label="Main navigation"><Link className="nav-item" href="/"><span>⌂</span> Overview</Link><Link className="nav-item active" href="/live-economy"><span>◈</span> LIVE economy</Link><a className="nav-item" href="#tiers"><span>♙</span> Creator tiers</a><Link className="nav-item" href="/platform-health"><span>⌘</span> Platform health</Link><a className="nav-item" href="#reconciliation"><span>⌘</span> Reconciliation</a><a className="nav-item" href="#audit"><span>≋</span> Audit trail</a></nav>
      <div className="sidebar-bottom"><div className="secure-note"><span className="secure-dot" /> Backend-authorized workspace</div><div className="sidebar-foot">Payout review is separate</div></div>
    </aside>
    <section className="main-area">
      <header className="topbar"><div className="crumb"><Link href="/">Workspace</Link> <span>/</span> LIVE economy</div><div className="topbar-right"><span className="staff-email">{context.user.email || "Authorized staff"}</span><SignOutButton /></div></header>
      <div className="content">
        <div className="eyebrow"><span className="eyebrow-line" /> LIVE OPERATIONS</div>
        <div className="hero-row"><div><h1>Creator-first<br /><em>economics.</em></h1><p className="hero-copy">Manage the approved revenue-share policy, verified creator tiers and financial integrity checks.</p></div></div>
        <div className="share-grid">
          <div className="share-card"><strong>75%</strong><span>Creator · standard</span><small>25% platform share</small></div>
          <div className="share-card"><strong>77%</strong><span>Verified high-performing</span><small>23% platform share</small></div>
          <div className="share-card"><strong>80%</strong><span>Elite creator</span><small>20% platform share</small></div>
        </div>
        <section className="connection-banner"><div className="connection-icon">◇</div><div className="connection-text"><strong>Share is calculated on eligible net provider proceeds</strong><span>Purchased Sparks only. Provider fees are deducted before the share. Promotional and legacy Sparks may score in PK battles but do not create cash earnings. Every earning stores its own share snapshot.</span></div><span className="status-tag">POLICY</span></section>
        <div className="section-heading"><div><span className="section-kicker">POLICY CONFIGURATION</span><h2>Standard reward rule</h2></div></div>
        <div className="dashboard-columns">
          <section className="surface-card"><h3>Create an inactive 75% draft</h3><p>Clearance period and minimum withdrawal are still commercial settings that must be explicitly approved. This form cannot enable payouts.</p><StandardPolicyForm /><p className="form-hint">Policy activation is {activationReady ? 'available after review' : 'blocked until provider settlement deductions and applicable tax treatment are verified by the backend'}.</p></section>
          <section className="surface-card"><h3>Standard policy history</h3>{rulesData === null ? <p>Policy data is unavailable. No active or inactive state is assumed.</p> : rules.length === 0 ? <p>No standard reward rules are configured. Creator earnings remain disabled.</p> : <div className="record-list">{rules.map((rule) => <article className="record" key={rule.id}><div className="record-head"><strong>75% creator · 25% platform</strong><span className={rule.is_active ? "status-live" : "status-muted"}>{rule.is_active ? "ACTIVE" : "INACTIVE DRAFT"}</span></div><p>Clearance: {rule.clearance_hours} hours</p><p>Minimum withdrawal: {naira(rule.minimum_withdrawal_minor)}</p><small>Created {new Date(rule.created_at).toLocaleString()}</small>{!rule.is_active ? <ActivatePolicyButton ruleId={rule.id} disabled={!activationReady} /> : null}</article>)}</div>}</section>
        </div>
        <div className="section-heading" id="tiers"><div><span className="section-kicker">VERIFIED CREATOR PROGRAMME</span><h2>Creator tier assignments</h2></div><span className="section-meta">{tiersData === null ? 'DATA UNAVAILABLE' : assignments.length + ' PREMIUM ASSIGNMENTS'}</span></div>
        <div className="dashboard-columns">
          <section className="surface-card"><h3>Assign or reset a creator tier</h3><p>Premium tiers are manually reviewed. A documented reason and internal evidence reference are required. No unapproved numerical qualification thresholds are assumed.</p><TierAssignmentForm /></section>
          <section className="surface-card"><h3>Current premium assignments</h3>{tiersData === null ? <p>Tier assignments are unavailable. No creator tier is assumed.</p> : assignments.length === 0 ? <p>No premium assignments exist. All creators default to 75% when the standard policy is active.</p> : <div className="record-list">{assignments.map((item) => <article className="record" key={item.creator_id}><div className="record-head"><strong>{tierName(item.tier_key)}</strong><span className="status-live">{(item.creator_share_bps / 100).toFixed(2)}%</span></div><code>{item.creator_id}</code><p>{item.reason}</p><small>Evidence: {item.evidence_reference}</small><small>Updated {new Date(item.updated_at).toLocaleString()}</small></article>)}</div>}</section>
        </div>
        <div className="section-heading" id="reconciliation"><div><span className="section-kicker">FINANCIAL INTEGRITY</span><h2>LIVE economy reconciliation</h2></div></div>
        <section className="surface-card"><div className="record-head"><h3>Server reconciliation status</h3><span className={reconciliation?.healthy ? "status-live" : "status-muted"}>{reconciliation?.healthy ? "HEALTHY" : "NOT VERIFIED"}</span></div>{reconciliation ? <><p>Issue count: {reconciliation.issueCount ?? "—"} · Risk clear: {reconciliation.riskClear ? "Yes" : "No"}</p><div className="metric-grid">{Object.entries(reconciliation.recordCounts || {}).map(([key,value]) => <div className="metric" key={key}><strong>{value}</strong><span>{key.replace(/([A-Z])/g," $1")}</span></div>)}</div></> : <p>Reconciliation data is unavailable. No healthy state is assumed when the backend does not respond.</p>}</section>
        <div className="section-heading" id="audit"><div><span className="section-kicker">APPEND-ONLY HISTORY</span><h2>Creator tier audit trail</h2></div></div>
        <section className="surface-card">{auditData === null ? <p>Audit data is unavailable. No empty-history claim is made.</p> : audit.length === 0 ? <p>No tier changes have been recorded yet.</p> : <div className="record-list">{audit.slice(0,30).map((item) => <article className="record" key={item.id}><div className="record-head"><strong>{item.action === "reset" ? "Reset to standard" : "Tier assignment"} · {tierName(item.new_tier_key)}</strong><span>{(item.creator_share_bps / 100).toFixed(2)}%</span></div><code>Creator {item.creator_id}</code><p>{item.reason}</p><small>Admin {item.admin_id} · {new Date(item.created_at).toLocaleString()}</small></article>)}</div>}</section>
        <footer className="page-footer"><span>© ZannyChat · LIVE economy operations</span><span>NO MOCK DATA · AUDITED ACTIONS</span></footer>
      </div>
    </section>
  </main>;
}
