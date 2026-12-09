import Link from "next/link";
const modules = [
  { icon: "◈", name: "LIVE economy", detail: "Sparks, gifts, creator earnings and reconciliation", status: "Integration next", href: "/live-economy" },
  { icon: "◎", name: "Creator operations", detail: "Creator accounts, eligibility and trust reviews", status: "Planned", href: "#creator-operations" },
  { icon: "⌁", name: "Safety & moderation", detail: "Reports, LIVE incidents and enforcement history", status: "Planned", href: "#safety" },
  { icon: "⌘", name: "Platform health", detail: "Backend, database and delivery observability", status: "Planned", href: "#platform-health" }
];
function Mark() { return <div className="brand-mark" aria-hidden="true"><span>♛</span></div>; }
export default function Home() {
  return <main className="shell">
    <aside className="sidebar">
      <Link className="brand" href="/" aria-label="ZannyChat Control Room home"><Mark /><span><strong>ZannyChat</strong><small>CONTROL ROOM</small></span></Link>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="nav-list" aria-label="Main navigation">
        <Link className="nav-item active" href="/"><span>⌂</span> Overview</Link>
        <Link className="nav-item" href="/live-economy"><span>◈</span> LIVE economy</Link>
        <a className="nav-item" href="#creator-operations"><span>♙</span> Creators</a>
        <a className="nav-item" href="#safety"><span>◇</span> Safety & moderation</a>
        <a className="nav-item" href="#platform-health"><span>⌘</span> Platform health</a>
        <a className="nav-item" href="#audit"><span>≋</span> Audit trail</a>
      </nav>
      <div className="sidebar-bottom"><div className="secure-note"><span className="secure-dot" /> Security-first workspace</div><div className="sidebar-foot">ZannyChat · Internal tools</div></div>
    </aside>
    <section className="main-area">
      <header className="topbar"><div className="crumb">Workspace <span>/</span> Overview</div><div className="topbar-right"><span className="env-pill"><i /> PREVIEW SHELL</span><div className="avatar">Z</div></div></header>
      <div className="content">
        <div className="eyebrow"><span className="eyebrow-line" /> THE OPERATIONS WORKSPACE</div>
        <div className="hero-row"><div><h1>Command with<br /><em>clarity.</em></h1><p className="hero-copy">A unified view of the systems, people and experiences powering ZannyChat.</p></div><div className="hero-orbit" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit-core">♛</div><span className="orbit-node node-a" /><span className="orbit-node node-b" /></div></div>
        <section className="connection-banner" aria-label="Integration status"><div className="connection-icon">⌁</div><div className="connection-text"><strong>Secure integrations are being connected</strong><span>This preview contains no live user, payment, creator or payout data. Operational modules remain unavailable until server-side authentication, role permissions and audited API access are verified.</span></div><span className="status-tag">NOT CONNECTED</span></section>
        <div className="section-heading"><div><span className="section-kicker">YOUR SYSTEMS</span><h2>Operations modules</h2></div><span className="section-meta">FOUNDATION · 01</span></div>
        <div className="module-grid">{modules.map((item,index)=><Link className="module-card" href={item.href} key={item.name}><div className="module-top"><span className="module-icon">{item.icon}</span><span className="module-index">0{index+1}</span></div><h3>{item.name}</h3><p>{item.detail}</p><div className="module-bottom"><span className="module-status"><i />{item.status}</span><span className="module-arrow">↗</span></div></Link>)}</div>
        <div className="lower-grid">
          <section className="surface-card"><div className="card-heading"><div><span className="section-kicker">SYSTEM TRUST</span><h3>Access before action</h3></div><span className="shield">◇</span></div><p>Every privileged operation will be authorized by the backend, scoped to a named staff role, and written to an append-only audit trail.</p><div className="trust-list"><span><b>01</b> Server-side identity checks</span><span><b>02</b> Least-privilege permissions</span><span><b>03</b> Confirmed, auditable actions</span></div></section>
          <section className="surface-card accent-card"><span className="section-kicker">DESIGN PRINCIPLE</span><h3>One control room.<br /><em>No blind spots.</em></h3><p>Operational truth over decorative dashboards. No fabricated metrics, no optimistic payment states, and no silent permission escalation.</p><div className="accent-line" /></section>
        </div>
        <footer className="page-footer"><span>© ZannyChat · Control Room</span><span>BUILT FOR TRUST · DESIGNED FOR SCALE</span></footer>
      </div>
    </section>
  </main>;
}
