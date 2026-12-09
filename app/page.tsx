import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/auth/admin";
import { SignOutButton } from "@/components/SignOutButton";

const modules = [
  { icon: "◈", name: "LIVE economy", detail: "Sparks, gifts, creator earnings and reconciliation", status: "Connected module", href: "/live-economy" },
  { icon: "◎", name: "Creator operations", detail: "Creator accounts, eligibility and trust reviews", status: "Planned", href: "#creator-operations" },
  { icon: "⌁", name: "Safety & moderation", detail: "Reports, LIVE incidents and enforcement history", status: "Planned", href: "#safety" },
  { icon: "⌘", name: "Platform health", detail: "Backend liveness and database readiness", status: "Connected module", href: "/platform-health" }
];
function Mark() { return <div className="brand-mark" aria-hidden="true"><span>♛</span></div>; }

export default async function Home() {
  const context = await getAdminContext();
  if (!context.ok) {
    if (context.kind === "unauthenticated") redirect("/sign-in");
    if (context.kind === "forbidden") redirect("/access-denied");
    if (context.kind === "setup") redirect("/setup-required");
    return <main className="auth-page"><section className="auth-card"><span className="brand-mark">♛</span><span className="eyebrow">SERVICE UNAVAILABLE</span><h1>Secure access<br /><em>is paused.</em></h1><p className="hero-copy">{context.message}</p><Link className="primary-button link-button" href="/sign-in">Try again</Link></section></main>;
  }
  return <main className="shell">
    <aside className="sidebar">
      <Link className="brand" href="/" aria-label="ZannyChat Control Room home"><Mark /><span><strong>ZannyChat</strong><small>CONTROL ROOM</small></span></Link>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="nav-list" aria-label="Main navigation">
        <Link className="nav-item active" href="/"><span>⌂</span> Overview</Link>
        <Link className="nav-item" href="/live-economy"><span>◈</span> LIVE economy</Link>
        <a className="nav-item" href="#creator-operations"><span>♙</span> Creators</a>
        <a className="nav-item" href="#safety"><span>◇</span> Safety & moderation</a>
        <Link className="nav-item" href="/platform-health"><span>⌘</span> Platform health</Link>
        <a className="nav-item" href="#audit"><span>≋</span> Audit trail</a>
      </nav>
      <div className="sidebar-bottom"><div className="secure-note"><span className="secure-dot" /> Backend-authorized workspace</div><div className="sidebar-foot">ZannyChat · Internal tools</div></div>
    </aside>
    <section className="main-area">
      <header className="topbar"><div className="crumb">Workspace <span>/</span> Overview</div><div className="topbar-right"><span className="staff-email">{context.user.email || "Authorized staff"}</span><span className="env-pill"><i /> STAFF ACCESS VERIFIED</span><SignOutButton /></div></header>
      <div className="content">
        <div className="eyebrow"><span className="eyebrow-line" /> THE OPERATIONS WORKSPACE</div>
        <div className="hero-row"><div><h1>Command with<br /><em>clarity.</em></h1><p className="hero-copy">A unified view of the systems, people and experiences powering ZannyChat.</p></div><div className="hero-orbit" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit-core">♛</div><span className="orbit-node node-a" /><span className="orbit-node node-b" /></div></div>
        <section className="connection-banner"><div className="connection-icon">⌁</div><div className="connection-text"><strong>Independent admin identity and LIVE economy access verified</strong><span>Every data request and mutation is re-authorized by the ZannyChat backend. The browser never receives service-role credentials or payout-review permissions.</span></div><span className="status-tag">AUTHORIZED</span></section>
        <div className="section-heading"><div><span className="section-kicker">YOUR SYSTEMS</span><h2>Operations modules</h2></div><span className="section-meta">FOUNDATION · 02</span></div>
        <div className="module-grid">{modules.map((item,index)=><Link className="module-card" href={item.href} key={item.name}><div className="module-top"><span className="module-icon">{item.icon}</span><span className="module-index">0{index+1}</span></div><h3>{item.name}</h3><p>{item.detail}</p><div className="module-bottom"><span className="module-status"><i />{item.status}</span><span className="module-arrow">↗</span></div></Link>)}</div>
        <div className="lower-grid">
          <section className="surface-card"><div className="card-heading"><div><span className="section-kicker">SYSTEM TRUST</span><h3>Access before action</h3></div><span className="shield">◇</span></div><p>Administrator credentials are verified independently by the backend. Each request is checked against the explicit LIVE economy administrator allowlist.</p><div className="trust-list"><span><b>01</b> Server-verified identity</span><span><b>02</b> Least-privilege access</span><span><b>03</b> Audited financial actions</span></div></section>
          <section className="surface-card accent-card"><span className="section-kicker">DESIGN PRINCIPLE</span><h3>One control room.<br /><em>No blind spots.</em></h3><p>Operational truth over decorative dashboards. No fabricated metrics, no optimistic payment states, and no silent permission escalation.</p><div className="accent-line" /></section>
        </div>
        <footer className="page-footer"><span>© ZannyChat · Control Room</span><span>BUILT FOR TRUST · DESIGNED FOR SCALE</span></footer>
      </div>
    </section>
  </main>;
}
