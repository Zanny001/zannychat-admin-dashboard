import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/auth/admin";
import { readBackendJson } from "@/lib/backend/read";
import { AdminShell } from "@/components/AdminShell";
import { SupportCaseManager } from "@/components/SupportCaseManager";
type Case={case_id:string;case_number:number;user_id:string;user_name:string;user_username:string;subject:string;category:string;status:string;priority:string;assigned_staff_id:string|null;assigned_staff_name:string|null;created_at:string;last_activity_at:string;message_count:number};
type Queue={cases?:Case[];pagination?:{total:number|null;hasMore:boolean|null;limit:number;offset:number};observedAt?:string};
type Assignee={user_id:string;name:string;username:string;role_key:string};
type Assignees={assignees?:Assignee[]};
type SupportMetrics={cases_created:number;open_backlog:number;urgent_backlog:number;unassigned_backlog:number;cases_resolved:number;median_first_response_minutes:number|null;median_resolution_minutes:number|null};
type MetricsResponse={metrics?:SupportMetrics|null;days:number;observedAt?:string};
const duration=(minutes:number|null|undefined)=>minutes===null||minutes===undefined?"No response yet":minutes<60?Math.round(minutes)+" min":(minutes/60).toFixed(1)+" hr";
export default async function SupportPage({searchParams}:{searchParams:Promise<{q?:string;status?:string;priority?:string;offset?:string}>}){
 const context=await getAdminContext();
 if(!context.ok){if(context.kind==="unauthenticated")redirect("/sign-in");if(context.kind==="forbidden")redirect("/access-denied");if(context.kind==="setup")redirect("/setup-required");return <main className="auth-page"><section className="auth-card"><h1>Support centre <em>unavailable.</em></h1><p className="hero-copy">{context.message}</p><Link className="primary-button link-button" href="/">Return to command centre</Link></section></main>;}
 const params=await searchParams;const query=typeof params.q==="string"?params.q.trim():"";const status=["open","in_progress","waiting_on_user","resolved","closed"].includes(params.status||"")?params.status||"":"";const priority=["low","normal","high","urgent"].includes(params.priority||"")?params.priority||"":"";const raw=Number(params.offset||0);const offset=Number.isInteger(raw)&&raw>=0&&raw<=10000?raw:0;
 const [queue,staff,metricData]=await Promise.all([
  query.length===0||query.length>=2&&query.length<=120?readBackendJson<Queue>(context.backendUrl,context.accessToken,"/admin/platform/support/cases?limit=25&offset="+offset+(query?"&q="+encodeURIComponent(query):"")+(status?"&status="+status:"")+(priority?"&priority="+priority:"")):Promise.resolve(null),
  readBackendJson<Assignees>(context.backendUrl,context.accessToken,"/admin/platform/support/assignees"),
  readBackendJson<MetricsResponse>(context.backendUrl,context.accessToken,"/admin/platform/support/metrics?days=7"),
 ]);
 const cases=queue?.cases||[];const total=queue?.pagination?.total??null;
 const pageUrl=(n:number)=>"/support?"+new URLSearchParams({q:query,status,priority,offset:String(n)}).toString();
 return <AdminShell email={context.user.email} permissions={context.permissions} active="/support" breadcrumb="Support centre">
  <div className="staff-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> CUSTOMER EXPERIENCE / CASE OPERATIONS</div><h1>Support <em>centre.</em></h1><p className="hero-copy">A unified support desk for account, billing, LIVE, calls, privacy and product issues. Case changes require reasons; private internal notes are never shown to customers.</p></div><div className="staff-seal"><span>▤</span><small>CARE<br/>OPERATIONS</small></div></div>
  <section className="people-search-panel support-filter-panel"><div><span className="section-kicker">CASE INTAKE & TRIAGE</span><h2>Find a support case</h2><p>Search by case number, subject or customer. Urgent and high-priority cases are ranked first.</p></div><form className="people-search" action="/support" method="get"><label htmlFor="support-q">Case or customer</label><div className="support-filter-controls"><input id="support-q" name="q" minLength={2} maxLength={120} defaultValue={query} placeholder="Search cases"/><select name="status" defaultValue={status}><option value="">All statuses</option><option value="open">Open</option><option value="in_progress">In progress</option><option value="waiting_on_user">Waiting on user</option><option value="resolved">Resolved</option><option value="closed">Closed</option></select><select name="priority" defaultValue={priority}><option value="">All priorities</option><option value="urgent">Urgent</option><option value="high">High</option><option value="normal">Normal</option><option value="low">Low</option></select><button className="primary-button" type="submit">Filter cases</button></div><span className="form-hint">Leave search empty to browse the queue. Search requires at least 2 characters.</span></form></section>
  <section className="support-metrics-grid" aria-label="Support performance metrics">
   {metricData?.metrics?[
    ["OPEN BACKLOG",metricData.metrics.open_backlog.toLocaleString("en-NG"),"Cases awaiting completion"],
    ["URGENT BACKLOG",metricData.metrics.urgent_backlog.toLocaleString("en-NG"),"Urgent unresolved cases"],
    ["UNASSIGNED",metricData.metrics.unassigned_backlog.toLocaleString("en-NG"),"Open cases without an owner"],
    ["CREATED · 7 DAYS",metricData.metrics.cases_created.toLocaleString("en-NG"),"New cases in this window"],
    ["RESOLVED · 7 DAYS",metricData.metrics.cases_resolved.toLocaleString("en-NG"),"Cases resolved in this window"],
    ["MEDIAN FIRST RESPONSE",duration(metricData.metrics.median_first_response_minutes),"Measured from case creation"],
    ["MEDIAN RESOLUTION",duration(metricData.metrics.median_resolution_minutes),"Measured from case creation"],
   ].map(([label,value,caption])=><article className="support-metric-card" key={label}><span>{label}</span><strong>{value}</strong><small>{caption}</small></article>):<div className="people-empty compact"><h3>Support performance metrics unavailable.</h3><p>Metrics are not fabricated; check support.read permission and the backend metrics service.</p></div>}
  </section>
  <SupportCaseManager cases={cases} assignees={staff?.assignees||[]} queueAvailable={queue!==null} assigneesAvailable={staff!==null} total={total}/>
  <div className="people-pagination"><span>{cases.length?offset+1:0}–{offset+cases.length}{total!==null?" of "+total:""}</span><div>{offset>0?<Link className="quiet-button" href={pageUrl(Math.max(0,offset-25))}>Previous</Link>:<span className="quiet-button disabled">Previous</span>}{queue?.pagination?.hasMore===true?<Link className="quiet-button" href={pageUrl(offset+25)}>Next</Link>:<span className="quiet-button disabled">Next</span>}</div></div>
  <section className="people-guardrail"><span className="section-kicker">SUPPORT PRIVACY & ACCOUNTABILITY</span><p>Customer replies and internal staff notes are separate records. Internal notes are excluded from customer APIs. Case status, priority, assignment and staff replies are written to the admin audit ledger. Support agents can access only the support domain, not payout or LIVE economy controls.</p></section>
  <footer className="page-footer"><span>© ZannyChat · Customer support operations</span><span>SUPPORT CASES · AUDITED</span></footer>
 </AdminShell>;
}
