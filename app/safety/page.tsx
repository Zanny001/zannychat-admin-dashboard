import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/auth/admin";
import { readBackendJson } from "@/lib/backend/read";
import { AdminShell } from "@/components/AdminShell";
import { SafetyCaseConsole } from "@/components/SafetyCaseConsole";

type Report = { report_id: string; reporter_id: string; reporter_name: string | null; reporter_username: string | null; reported_user_id: string; reported_name: string | null; reported_username: string | null; reason: string; created_at: string; case_id: string | null; case_status: string | null; case_severity: string | null; status_id?: string | null; status_text?: string | null; status_media_kind?: string | null; status_created_at?: string | null; status_expires_at?: string | null };
type SafetyCase = { case_id: string; report_id: string; status: string; severity: string; category: string; assigned_to: string | null; created_at: string; updated_at: string; reporter_name: string | null; reporter_username: string | null; reported_name: string | null; reported_username: string | null; report_reason: string };
type ReportsResponse = { reports?: Report[] };
type CasesResponse = { cases?: SafetyCase[] };
type Assignee = { user_id: string; name: string | null; username: string | null; role_key: string };
type AssigneesResponse = { assignees?: Assignee[] };

export default async function SafetyPage() {
  const context = await getAdminContext();
  if (!context.ok) {
    if (context.kind === "unauthenticated") redirect("/sign-in");
    if (context.kind === "forbidden") redirect("/access-denied");
    if (context.kind === "setup") redirect("/setup-required");
    return <main className="auth-page"><section className="auth-card"><h1>Trust & Safety <em>unavailable.</em></h1><p className="hero-copy">{context.message}</p><Link className="primary-button link-button" href="/">Return to command centre</Link></section></main>;
  }
  const canManageSafety = context.permissions.includes('safety.case.manage');
  const [reportsData,casesData,assigneesData] = await Promise.all([
    readBackendJson<ReportsResponse>(context.backendUrl,context.accessToken,"/admin/platform/safety/reports?limit=25&offset=0"),
    readBackendJson<CasesResponse>(context.backendUrl,context.accessToken,"/admin/platform/safety/cases?limit=25&offset=0"),
    canManageSafety ? readBackendJson<AssigneesResponse>(context.backendUrl,context.accessToken,"/admin/platform/safety/assignees") : Promise.resolve(null),
  ]);
  return <AdminShell email={context.user.email} permissions={context.permissions} active="/safety" breadcrumb="Trust & Safety">
    <div className="safety-heading">
      <div><div className="eyebrow"><span className="eyebrow-line" /> TRUST, SAFETY & COMMUNITY HEALTH</div><h1>Protect the <em>community.</em></h1><p className="hero-copy">Review incoming reports, open tracked investigations, document decisions and keep an auditable case history.</p></div>
      <div className="safety-seal"><span>◇</span><small>HUMAN<br/>REVIEW</small></div>
    </div>
    <section className="safety-policy-note"><strong>Review-first operations</strong><p>Reports are preserved as submitted. Opening a case does not automatically punish an account. Every case update requires a reason, case ownership is limited to enabled Trust & Safety staff or super administrators, and internal notes are append-only. Account enforcement actions are not enabled in this release.</p></section>
    <SafetyCaseConsole reports={reportsData?.reports||[]} cases={casesData?.cases||[]} assignees={assigneesData?.assignees||[]} assigneesAvailable={assigneesData!==null} canManageSafety={canManageSafety} reportsAvailable={reportsData!==null} casesAvailable={casesData!==null}/>
    <footer className="page-footer"><span>© ZannyChat · Trust & Safety</span><span>PRIVATE CASE DATA · AUDITED ACTIONS</span></footer>
  </AdminShell>;
}
