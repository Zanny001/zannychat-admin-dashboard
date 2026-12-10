import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/auth/admin";
import { readBackendJson } from "@/lib/backend/read";
import { AdminShell } from "@/components/AdminShell";
import { StaffManager } from "@/components/StaffManager";
type Staff={user_id:string;name:string|null;username:string|null;role_key:string;enabled:boolean;reason:string;created_at:string;updated_at:string};
type StaffResponse={staff?:Staff[];observedAt?:string};
type Invitation={id:string;email:string;full_name:string;role_key:string;reason:string;expires_at:string;status:'pending'|'accepted'|'revoked'|'expired'|'declined';created_at:string;recipient_user_id:string|null;declined_at:string|null};
type InvitationResponse={invitations?:Invitation[]};
export default async function StaffPage(){
  const context=await getAdminContext();
  if(!context.ok){
    if(context.kind==="unauthenticated")redirect("/sign-in");
    if(context.kind==="forbidden")redirect("/access-denied");
    if(context.kind==="setup")redirect("/setup-required");
    return <main className="auth-page"><section className="auth-card"><h1>Staff access <em>unavailable.</em></h1><p className="hero-copy">{context.message}</p><Link className="primary-button link-button" href="/">Return to command centre</Link></section></main>;
  }
  const canManageStaff=context.permissions.includes("platform.staff.manage");
  const [data,invitations]=await Promise.all([
    readBackendJson<StaffResponse>(context.backendUrl,context.accessToken,"/admin/platform/staff?limit=100&offset=0"),
    canManageStaff
      ? readBackendJson<InvitationResponse>(context.backendUrl,context.accessToken,"/admin-auth/invitations")
      : Promise.resolve<InvitationResponse|null>(null),
  ]);
  return <AdminShell email={context.user.email} permissions={context.permissions} active="/staff" breadcrumb="Staff access">
    <div className="staff-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> SECURITY & ACCESS GOVERNANCE</div><h1>Staff <em>governance.</em></h1><p className="hero-copy">Manage least-privilege platform roles, review operator access and preserve a reasoned history of every permission change.</p></div><div className="staff-seal"><span>♧</span><small>LEAST<br/>PRIVILEGE</small></div></div>
    <section className="staff-policy-banner"><strong>Role-based access control is active</strong><p>Backend endpoints verify the staff role and permission on every request. The browser cannot grant itself access. Payout review and payout execution remain separately gated.</p></section>
    {data===null?<section className="people-empty"><span className="section-kicker">STAFF DIRECTORY UNAVAILABLE</span><h3>Operator records could not be retrieved.</h3><p>This can indicate missing staff-read permission or an unavailable backend. No empty staff list is assumed.</p></section>:<StaffManager staff={data.staff||[]} invitations={invitations?.invitations||[]} canManageStaff={canManageStaff}/>}
    <footer className="page-footer"><span>© ZannyChat · Staff governance</span><span>ROLE CHANGES AUDITED · NO DELETE OPERATIONS</span></footer>
  </AdminShell>;
}
