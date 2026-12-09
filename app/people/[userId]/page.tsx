import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/auth/admin";
import { readBackendJson } from "@/lib/backend/read";
import { AdminShell } from "@/components/AdminShell";

type Account={user_id:string;name:string;username:string;avatar_color:string;online:boolean;created_at:string;conversation_count:number;direct_call_count:number;group_call_count:number;reports_received:number;live_stream_count:number;active_live_stream_count:number;live_reports_received:number;channel_count:number};
type Detail={user?:Account;observedAt?:string};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const fmt=(n:number)=>Number.isFinite(Number(n))?Number(n).toLocaleString("en-NG"):"—";
function Metric({label,value,detail}:{label:string;value:number;detail:string}){return <article className="ops-metric-card"><span>{label}</span><strong>{fmt(value)}</strong><small>{detail}</small></article>}
export default async function PersonDetailPage({params}:{params:Promise<{userId:string}>}){
 const {userId}=await params;const context=await getAdminContext();
 if(!context.ok){if(context.kind==="unauthenticated")redirect("/sign-in");if(context.kind==="forbidden")redirect("/access-denied");if(context.kind==="setup")redirect("/setup-required");return <main className="auth-page"><section className="auth-card"><h1>Account detail <em>unavailable.</em></h1><p className="hero-copy">{context.message}</p><Link className="primary-button link-button" href="/">Return to command centre</Link></section></main>;}
 const detail=uuid.test(userId)?await readBackendJson<Detail>(context.backendUrl,context.accessToken,"/admin/platform/users/"+userId):null;
 const user=detail?.user;
 return <AdminShell email={context.user.email} permissions={context.permissions} active="/people" breadcrumb="Account detail">
  <div className="people-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> PEOPLE INTELLIGENCE / ACCOUNT PROFILE</div><h1>Account <em>overview.</em></h1><p className="hero-copy">A privacy-minimized operational profile and verified activity aggregates. Every account detail view is recorded in the append-only admin audit trail.</p></div><div className="people-seal"><span>♙</span><small>ACCOUNT<br/>INTELLIGENCE</small></div></div>
  <div className="account-detail-back"><Link className="quiet-button" href="/people">← Back to people directory</Link></div>
  {user===undefined?<section className="people-empty"><span className="section-kicker">{detail===null?"DATA SOURCE UNAVAILABLE":"ACCOUNT NOT FOUND"}</span><h3>{detail===null?"Account details could not be retrieved.":"This account could not be found."}</h3><p>{detail===null?"Check the people.read permission and backend availability. No empty account record is assumed.":"The supplied account identifier does not resolve to a current profile."}</p></section>:<>
   <section className="account-identity-card"><div className="person-avatar account-avatar" style={{background:user.avatar_color||"#51417e"}}>{(user.name||"U").slice(0,1).toUpperCase()}</div><div className="account-identity-copy"><span className="section-kicker">VERIFIED PROFILE RECORD</span><h2>{user.name||"Unnamed account"}</h2><p>@{user.username}</p><div className="account-tags"><span className={user.online?"person-presence online":"person-presence"}><i/>{user.online?"Online now":"Not online"}</span><span className="creator-tier">Verified profile record</span></div></div><div className="account-created"><span>MEMBER SINCE</span><strong>{new Date(user.created_at).toLocaleDateString("en-NG",{dateStyle:"long"})}</strong><small>{user.user_id}</small></div></section>
   <section className="people-results"><div className="people-results-head"><div><span className="section-kicker">PRODUCT ACTIVITY</span><h2>Account activity overview</h2></div><span className="section-meta">AUDITED DETAIL VIEW</span></div><div className="ops-metric-grid account-metric-grid">
    <Metric label="CONVERSATIONS" value={user.conversation_count} detail="Membership records"/>
    <Metric label="DIRECT CALLS" value={user.direct_call_count} detail="Caller or recipient"/>
    <Metric label="GROUP CALLS" value={user.group_call_count} detail="Participant records"/>
    <Metric label="REPORTS RECEIVED" value={user.reports_received} detail="User report records"/>
    <Metric label="LIVE STREAMS" value={user.live_stream_count} detail="Creator broadcasts"/>
    <Metric label="LIVE NOW" value={user.active_live_stream_count} detail="Active creator rooms"/>
    <Metric label="LIVE REPORTS" value={user.live_reports_received} detail="Reports against their rooms"/>
    <Metric label="CHANNELS OWNED" value={user.channel_count} detail="Channel ownership records"/>
   </div></section>
   <section className="people-guardrail"><span className="section-kicker">PRIVACY & ENFORCEMENT BOUNDARY</span><p>User-authored profile status text is intentionally excluded. This page does not expose email addresses, phone numbers, private messages, conversation names, call recordings or media tokens. It is read-only. Account restrictions, suspension, deletion and appeals remain unavailable until their policy, evidence, expiry, review, reversal and audit workflows are complete.</p></section>
  </>}
 </AdminShell>;
}
