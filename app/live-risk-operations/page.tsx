import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/auth/admin";
import { readBackendJson } from "@/lib/backend/read";
import { AdminShell } from "@/components/AdminShell";

type RiskCase = {
  id: string;
  purchase_id: string | null;
  event_type: string;
  provider_reference: string;
  provider_status: string | null;
  resolution: string | null;
  amount_minor: number | null;
  currency: string | null;
  status: "open" | "unmatched" | "failed";
  provider_due_at: string | null;
  created_at: string;
  updated_at: string;
};

const label = (value: string) => value.replace(/[._-]/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
const money = (minor: number | null, currency: string | null) => minor == null || !currency
  ? "Amount not supplied by provider"
  : currency.toUpperCase() + " " + (minor / 100).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default async function LiveRiskOperationsPage() {
  const context = await getAdminContext();
  if (!context.ok) {
    if (context.kind === "unauthenticated") redirect("/sign-in");
    if (context.kind === "forbidden") redirect("/access-denied");
    if (context.kind === "setup") redirect("/setup-required");
    return <main className="auth-page"><section className="auth-card"><h1>Refunds & disputes unavailable.</h1><p className="hero-copy">{context.message}</p><Link className="primary-button link-button" href="/">Return to overview</Link></section></main>;
  }
  if (!context.permissions.includes("finance.economy.read")) redirect("/access-denied");
  const access = await readBackendJson<{ isAdmin?: boolean }>(context.backendUrl, context.accessToken, "/live/admin/risk-operations/access");
  if (access?.isAdmin !== true) {
    if (access === null) return <main className="auth-page"><section className="auth-card"><h1>Risk operations unavailable.</h1><p className="hero-copy">The backend could not verify finance access. No payment case data is displayed.</p></section></main>;
    redirect("/access-denied");
  }
  const queue = await readBackendJson<{ cases?: RiskCase[]; limit?: number }>(context.backendUrl, context.accessToken, "/live/admin/risk-operations/queue");
  const cases = queue?.cases || [];
  return <AdminShell email={context.user.email} permissions={context.permissions} active="/live-risk-operations" breadcrumb="Refunds & disputes">
    <div className="content">
      <div className="eyebrow"><span className="eyebrow-line" /> LIVE FINANCIAL RISK</div>
      <div className="hero-row"><div><h1>Refunds &<br /><em>disputes.</em></h1><p className="hero-copy">A restricted operations view of provider-verified refund and dispute events, including Paystack response deadlines.</p></div></div>
      <section className="connection-banner"><div className="connection-icon">◇</div><div className="connection-text"><strong>Case visibility is not a refund or payout action</strong><span>This queue is read-only. It does not issue refunds, submit dispute evidence, release held Sparks or change creator earnings. Those actions require separate, audited workflows.</span></div><span className="status-tag">READ ONLY</span></section>
      <div className="section-heading"><div><span className="section-kicker">PROVIDER EVENT QUEUE</span><h2>Cases requiring attention</h2></div><span className="section-meta">{queue === null ? "DATA UNAVAILABLE" : cases.length + " CASES · MAX " + (queue.limit || 100)}</span></div>
      <section className="surface-card">
        {queue === null ? <p>Risk case data is unavailable. No empty-queue claim is made.</p> : cases.length === 0 ? <p>No open, unmatched or failed provider risk events are currently in the review queue.</p> : <div className="record-list">{cases.map((item) => <article className="record" key={item.id}>
          <div className="record-head"><strong>{label(item.event_type)}</strong><span className={item.status === "open" ? "status-live" : "status-muted"}>{item.status.toUpperCase()}</span></div>
          <p>Provider reference: <code>{item.provider_reference}</code></p>
          <p>Provider status: {item.provider_status ? label(item.provider_status) : "Not supplied"} · {money(item.amount_minor, item.currency)}</p>
          {item.resolution ? <p>Resolution: {label(item.resolution)}</p> : null}
          <p>Dispute response deadline: {item.provider_due_at ? new Date(item.provider_due_at).toLocaleString("en-NG", { timeZone: "Africa/Lagos" }) : "No provider deadline supplied"}</p>
          <small>Received {new Date(item.created_at).toLocaleString("en-NG", { timeZone: "Africa/Lagos" })} · Case {item.id}</small>
        </article>)}</div>}
      </section>
      <footer className="page-footer"><span>© ZannyChat · LIVE financial risk operations</span><span>PROVIDER-VERIFIED EVENTS · NO MOCK ACTIONS</span></footer>
    </div>
  </AdminShell>;
}
