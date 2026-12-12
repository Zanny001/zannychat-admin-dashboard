import Link from "next/link";
import { SignOutButton } from "@/components/SignOutButton";

const groups = [
  { label: "COMMAND", items: [{ href: "/", icon: "⌂", label: "Overview" }] },
  { label: "INTELLIGENCE", items: [{ href: "/analytics", icon: "⌗", label: "Platform analytics" }] },
  { label: "PEOPLE", items: [{ href: "/people", icon: "♙", label: "People directory" }, { href: "/creators", icon: "✧", label: "Creator operations" }, { href: "/creators/verification", icon: "♛", label: "Publisher verification" }] },
  { label: "TRUST & SAFETY", items: [{ href: "/safety", icon: "◇", label: "Safety operations" }] },
  { label: "CONTENT & COMMUNITY", items: [{ href: "/content", icon: "▣", label: "Channels & content" }] },
  { label: "CALLS & REALTIME", items: [{ href: "/calls-operations", icon: "◌", label: "Calls & realtime" }] },
  { label: "SUPPORT", items: [{ href: "/support", icon: "▤", label: "Support centre" }] },
  { label: "PLATFORM", items: [{ href: "/platform-health", icon: "◉", label: "Platform health" }] },
  { label: "LIVE & REVENUE", items: [{ href: "/live-operations", icon: "◉", label: "LIVE operations" }, { href: "/live-economy", icon: "◈", label: "LIVE economy" }, { href: "/live-risk-operations", icon: "!", label: "Refunds & disputes" }, { href: "/live-payout-review", icon: "⇢", label: "Payout verification" }] },
  { label: "GOVERNANCE", items: [{ href: "/audit", icon: "⌁", label: "Audit trail" }, { href: "/staff", icon: "♧", label: "Staff access" }] },
  { label: "SECURITY", items: [{ href: "/security", icon: "⛨", label: "Security posture" }, { href: "/security/sessions", icon: "◷", label: "Admin sessions" }] },
];
const planned = [

  { icon: "▣", label: "Community campaigns" },
];
const permissionByHref: Record<string, string> = {
  "/": "platform.overview.read",
  "/analytics": "platform.analytics.read",
  "/people": "people.read",
  "/creators": "creators.read",
  "/creators/verification": "creator.verification.read",
  "/safety": "safety.read",
  "/content": "content.read",
  "/platform-health": "platform.health.read",
  "/calls-operations": "calls.read",
  "/support": "support.read",
  "/live-operations": "live.rooms.read",
  "/live-economy": "finance.economy.read",
  "/live-risk-operations": "finance.economy.read",
  "/live-payout-review": "finance.payouts.review",
  "/audit": "platform.audit.read",
  "/staff": "platform.staff.read",
  "/security": "platform.security.read",
  "/security/sessions": "platform.security.sessions.read",
};
export function AdminShell({ email, active, breadcrumb, permissions, children }: { email: string; active: string; breadcrumb: string; permissions: string[]; children: React.ReactNode }) {
  const visibleGroups = groups.map(group => ({ ...group, items: group.items.filter(item => permissions.includes(permissionByHref[item.href] || "platform.overview.read")) })).filter(group => group.items.length > 0);
  return <main className="shell command-shell">
    <aside className="sidebar command-sidebar">
      <Link className="brand" href="/" aria-label="ZannyChat Control Room"><span className="brand-mark">♛</span><span><strong>ZannyChat</strong><small>PLATFORM CONTROL</small></span></Link>
      <div className="workspace-label">OPERATIONS</div>
      <nav className="nav-list command-nav" aria-label="Admin navigation">
        {visibleGroups.map(group => <div className="nav-group" key={group.label}><span className="nav-group-label">{group.label}</span>{group.items.map(item => <Link className={active === item.href ? "nav-item active" : "nav-item"} href={item.href} key={item.href}><span>{item.icon}</span>{item.label}</Link>)}</div>)}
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
