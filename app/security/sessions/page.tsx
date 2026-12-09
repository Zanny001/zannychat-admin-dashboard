import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/auth/admin";
import { readBackendJson } from "@/lib/backend/read";
import { AdminShell } from "@/components/AdminShell";
import { AdminSessionManager } from "@/components/AdminSessionManager";
type Session={session_id:string;issued_at:string;expires_at:string;last_seen_at:string|null;revoked_at:string|null;revoked_reason:string|null;current:boolean;state:"active"|"expired"|"revoked"};
type SessionResponse={sessions?:Session[];observedAt?:string};
export default async function AdminSessionsPage(){
 const context=await getAdminContext();
 if(!context.ok){if(context.kind==="unauthenticated")redirect("/sign-in");if(context.kind==="forbidden")redirect("/access-denied");if(context.kind==="setup")redirect("/setup-required");return <main className="auth-page"><section className="auth-card"><h1>Admin sessions <em>unavailable.</em></h1><p className="hero-copy">{context.message}</p><Link className="primary-button link-button" href="/">Return to command centre</Link></section></main>;}
 const data=await readBackendJson<SessionResponse>(context.backendUrl,context.accessToken,"/admin-auth/sessions");
 return <AdminShell email={context.user.email} permissions={context.permissions} active="/security/sessions" breadcrumb="Admin sessions">
  <div className="staff-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> SECURITY / SESSION ASSURANCE</div><h1>Admin <em>sessions.</em></h1><p className="hero-copy">Review and revoke administrator sessions independently of your app account. Every revocation requires a reason and is recorded in the audit trail.</p></div><div className="staff-seal"><span>⛨</span><small>SESSION<br/>CONTROL</small></div></div>
  <section className="staff-policy-banner"><strong>Revocable administrator sessions</strong><p>New independent-admin logins are registered server-side. Each protected request validates that the session remains active. Existing sessions issued before this security rollout remain valid until they expire.</p></section>
  {data===null?<section className="people-empty"><span className="section-kicker">SESSION INVENTORY UNAVAILABLE</span><h3>Administrator sessions could not be retrieved.</h3><p>This can indicate missing session-security permission or an unavailable backend. No empty session inventory is assumed.</p></section>:<AdminSessionManager sessions={data.sessions||[]}/>}
  <footer className="page-footer"><span>© ZannyChat · Security operations</span><span>SESSION REGISTRY · REVOCATION AUDITED</span></footer>
 </AdminShell>;
}
