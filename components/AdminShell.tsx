import Link from "next/link";
import { SignOutButton } from "@/components/SignOutButton";

const groups = [
  { label: "COMMAND", items: [{ href: "/", icon: "⌂", label: "Overview" }] },
  { label: "PEOPLE", items: [{ href: "/people", icon: "♙", label: "People directory" }, { href: "/creators", icon: "✧", label: "Creator operations" }] },
  { label: "TRUST & SAFETY", items: [{ href: "/safety", icon: "◇", label: "Safety operations" }] },
  { label: "PLATFORM", items: [{ href: "/platform-health", icon: "◉", label: "Platform health" }] },
  { label: "LIVE & REVENUE", items: [{ href: "/live-operations", icon: "◉", label: "LIVE operations" }, { href: "/live-economy", icon: "◈", label: "LIVE economy" }] },
  { label: "GOVERNANCE", items: [{ href: "/audit", icon: "⌁", label: "Audit trail" }, { href: "/staff", icon: "♧", label: "Staff access" }] },
];
const planned = [

  { icon: "▣", label: "Content & channels" },
  { icon: "◌", label: "Calls & realtime" },
  { icon: "▤", label: "Support cases" },
  { icon: "♧", label: "Staff access" },
];
export function AdminShell({ email, active, breadcrumb, children }: { email: string; active: string; breadcrumb: string; children: React.ReactNode }) {
  return <main className="shell command-shell">
    <aside className="sidebar command-sidebar">
      <Link className="brand" href="/" aria-label="ZannyChat Control Room"><span className="brand-mark">♛</span><span><strong>ZannyChat</strong><small>PLATFORM CONTROL</small></span></Link>
      <div className="workspace-label">OPERATIONS</div>
      <nav className="nav-list command-nav" aria-label="Admin navigation">
        {groups.map(group => <div className="nav-group" key={group.label}><span className="nav-group-label">{group.label}</span>{group.items.map(item => <Link className={active === item.href ? "nav-item active" : "nav-item"} href={item.href} key={item.href}><span>{item.icon}</span>{item.label}</Link>)}</div>)}
        <div className="nav-group"><span className="nav-group-label">IN DEVELOPMENT</span>{planned.map(item => <div className="nav-item nav-item-disabled" key={item.label} aria-disabled="true" title="Not yet connected to a staff administration API"><span>{item.icon}</span>{item.label}<small>BUILDING</small></div>)}</div>
      </nav>
      <div className="sidebar-bottom"><div className="secure-note"><span className="secure-dot" /> Backend-authorized session</div><div className="sidebar-foot">ZannyChat · Internal operations</div></div>
    </aside>
    <section className="main-area command-main">
      <header className="topbar command-topbar"><div className="crumb"><span className="crumb-root">CONTROL ROOM</span><span>/</span>{breadcrumb}</div><div className="topbar-right"><span className="env-pill"><i /> PRODUCTION</span><span className="staff-email">{email || "Authorized staff"}</span><SignOutButton /></div></header>
      <div className="command-content">{children}</div>
    </section>
  </main>;
}
