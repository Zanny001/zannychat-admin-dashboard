"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
type Staff={user_id:string;name:string|null;username:string|null;role_key:string;enabled:boolean;reason:string;created_at:string;updated_at:string};
type Invitation={id:string;email:string;full_name:string;role_key:string;reason:string;expires_at:string;status:"pending"|"accepted"|"revoked"|"expired"|"declined";created_at:string;recipient_user_id:string|null;declined_at:string|null};
const roles=[["platform_operator","Platform operations"],["trust_safety","Trust & Safety"],["creator_operations","Creator operations"],["finance_analyst","Finance analyst"],["payout_reviewer","Payout reviewer"],["support_agent","Support agent"],["content_moderator","Content moderator"],["security_admin","Security administrator"]];
const label=(key:string)=>roles.find(([value])=>value===key)?.[1]||key;
export function StaffManager({staff,invitations,canManageStaff}:{staff:Staff[];invitations:Invitation[];canManageStaff:boolean}){
  const router=useRouter();
  const [userId,setUserId]=useState("");
  const [roleKey,setRoleKey]=useState("support_agent");
  const [enabled,setEnabled]=useState(true);
  const [reason,setReason]=useState("");
  const [email,setEmail]=useState("");
  const [fullName,setFullName]=useState("");
  const [inviteRole,setInviteRole]=useState("support_agent");
  const [inviteReason,setInviteReason]=useState("");
  const [revokeReason,setRevokeReason]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState<{kind:"success"|"error";text:string}|null>(null);
  const [manualInviteUrl,setManualInviteUrl]=useState("");
  function edit(item:Staff){setUserId(item.user_id);setRoleKey(item.role_key);setEnabled(item.enabled);setReason("");setMessage(null);}
  async function invite(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();setBusy(true);setMessage(null);
    try{
      const response=await fetch("/api/platform-admin/staff-invitations",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,fullName,roleKey:inviteRole,reason:inviteReason})});
      const payload=await response.json().catch(()=>({error:"The server returned an unreadable response."}));
      if(!response.ok)throw new Error(payload.error||"Staff invitation failed.");
      setManualInviteUrl(payload.delivery==="manual_verified_account"?String(payload.inviteUrl||"https://zannychat.vercel.app"):"");setMessage({kind:"success",text:payload.delivery==="in_app"?"Crown Access invitation delivered to the existing verified ZannyChat member. They can review it in Notifications and accept or decline.":payload.delivery==="manual_verified_account"?"Invitation created without email delivery. Share the ZannyChat link privately; the invitee must sign in or register with this exact email using a verified identity, then open Notifications → Crown Access.":"Email invitation sent. Staff access remains pending until the invitee verifies their email and creates an independent administrator password."});
      setEmail("");setFullName("");setInviteReason("");router.refresh();
    }catch(error){setMessage({kind:"error",text:error instanceof Error?error.message:"Staff invitation failed."});}
    finally{setBusy(false);}
  }
  async function save(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();setBusy(true);setMessage(null);
    try{
      const response=await fetch("/api/platform-admin/staff/"+encodeURIComponent(userId.trim()),{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({roleKey,enabled,reason})});
      const payload=await response.json().catch(()=>({error:"The server returned an unreadable response."}));
      if(!response.ok)throw new Error(payload.error||"Staff role update failed.");
      setMessage({kind:"success",text:"Staff role updated and audit event recorded."});setReason("");router.refresh();
    }catch(error){setMessage({kind:"error",text:error instanceof Error?error.message:"Staff role update failed."});}
    finally{setBusy(false);}
  }
  async function resend(id:string){
    setBusy(true);setMessage(null);
    try{
      const response=await fetch("/api/platform-admin/staff-invitations/"+encodeURIComponent(id)+"/resend",{method:"POST"});
      const payload=await response.json().catch(()=>({error:"The server returned an unreadable response."}));
      if(!response.ok)throw new Error(payload.error||"Invitation email could not be resent.");
      setManualInviteUrl(payload.delivery==="manual_verified_account"?String(payload.inviteUrl||"https://zannychat.vercel.app"):"");setMessage({kind:"success",text:payload.delivery==="in_app"?"Crown Access invitation delivered to the existing verified ZannyChat member. They can review it in Notifications and accept or decline.":payload.delivery==="manual_verified_account"?"Invitation created without email delivery. Share the ZannyChat link privately; the invitee must sign in or register with this exact email using a verified identity, then open Notifications → Crown Access.":"Email invitation sent. Staff access remains pending until the invitee verifies their email and creates an independent administrator password."});
      router.refresh();
    }catch(error){setMessage({kind:"error",text:error instanceof Error?error.message:"Invitation email could not be resent."});}
    finally{setBusy(false);}
  }
  async function revoke(id:string){
    if(revokeReason.trim().length<5){setMessage({kind:"error",text:"Enter a reason of at least 5 characters before revoking an invitation."});return;}
    setBusy(true);setMessage(null);
    try{
      const response=await fetch("/api/platform-admin/staff-invitations/"+encodeURIComponent(id)+"/revoke",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({reason:revokeReason})});
      const payload=await response.json().catch(()=>({error:"The server returned an unreadable response."}));
      if(!response.ok)throw new Error(payload.error||"Invitation revocation failed.");
      setMessage({kind:"success",text:"Invitation revoked. Its link can no longer activate staff access."});setRevokeReason("");router.refresh();
    }catch(error){setMessage({kind:"error",text:error instanceof Error?error.message:"Invitation revocation failed."});}
    finally{setBusy(false);}
  }
  return <div className="staff-manager">
    {message?<div className={"safety-flash "+message.kind} role="status">{message.text}{manualInviteUrl?<div className="staff-row-meta"><a href={manualInviteUrl} target="_blank" rel="noreferrer">{manualInviteUrl}</a><button className="quiet-button" type="button" onClick={async()=>{try{await navigator.clipboard.writeText(manualInviteUrl);setMessage({kind:"success",text:"ZannyChat onboarding link copied. Share it privately with the invited email address."});}catch{setMessage({kind:"error",text:"Clipboard access is unavailable. Copy the link shown above manually."});}}}>Copy onboarding link</button></div>:null}</div>:null}
{canManageStaff?    <section className="staff-panel staff-editor">
      <div><span className="section-kicker">NEW STAFF ONBOARDING</span><h2>Invite a team member</h2><p>Invite an existing verified member instantly, or create a manual invitation for someone who will register or sign in with the invited email address. No SMTP delivery is required.</p></div>
      <form onSubmit={invite} className="staff-form">
        <label>Staff email address<input type="email" value={email} onChange={event=>setEmail(event.target.value)} required maxLength={254} autoComplete="email" placeholder="colleague@example.com"/></label>
        <label>Full name<input value={fullName} onChange={event=>setFullName(event.target.value)} required minLength={1} maxLength={120} autoComplete="name" placeholder="Staff member's name"/></label>
        <label>Staff role<select value={inviteRole} onChange={event=>setInviteRole(event.target.value)}>{roles.map(([key,name])=><option key={key} value={key}>{name}</option>)}</select></label>
        <label>Reason for granting access<textarea value={inviteReason} onChange={event=>setInviteReason(event.target.value)} required minLength={5} maxLength={500} rows={3} placeholder="Business need and responsibilities for this staff member."/></label>
        <button className="primary-button" type="submit" disabled={busy||!email.trim()||fullName.trim().length<1||inviteReason.trim().length<5}>{busy?"Processing…":"Create staff invitation"}</button>
        <span className="form-hint">Existing verified members receive a private in-app invitation. For a new member, share the onboarding link privately; the invitee must authenticate with this exact email using a verified identity before the invitation appears. Expires after 48 hours; super administrator access cannot be invited.</span>
      </form>
    </section>:null}
{canManageStaff?    <section className="staff-panel">
      <div className="staff-panel-head"><div><span className="section-kicker">INVITATION QUEUE</span><h2>Pending and recent invitations</h2><p>Existing verified members receive invitations in-app. New accounts use the email verification flow. Acceptance always provisions a separate administrator password.</p></div><span className="section-meta">{invitations.filter(item=>item.status==="pending").length} PENDING</span></div>
      {invitations.length===0?<div className="safety-empty">No invitations have been issued yet.</div>:<div className="staff-list">{invitations.map(item=><article className="staff-row" key={item.id}>
        <div className="staff-identity"><span className="staff-avatar">{(item.full_name||"S").slice(0,1).toUpperCase()}</span><div><strong>{item.full_name}</strong><span>{item.email}</span><code>{label(item.role_key)}</code></div></div>
        <div className="staff-role-cell"><strong>{item.status.toUpperCase()}</strong><span>{item.status==="pending"?"Expires "+new Date(item.expires_at).toLocaleString("en-NG"):"Created "+new Date(item.created_at).toLocaleDateString("en-NG")}</span></div>
        {item.status==="pending"?<div className="staff-row-meta"><button className="quiet-button" type="button" disabled={busy} onClick={()=>resend(item.id)}>{item.recipient_user_id?"Refresh in-app invitation":"Resend verification email"}</button><button className="quiet-button" type="button" disabled={busy} onClick={()=>revoke(item.id)}>Revoke invite</button></div>:null}
      </article>)}</div>}
      {invitations.some(item=>item.status==="pending")?<label className="staff-revoke-reason">Reason for revoking an invitation<input value={revokeReason} onChange={event=>setRevokeReason(event.target.value)} minLength={5} maxLength={500} placeholder="Reason required before revocation"/></label>:null}
    </section>:null}
    <section className="staff-panel">
      <div className="staff-panel-head"><div><span className="section-kicker">STAFF DIRECTORY</span><h2>Authorized operators</h2><p>Platform roles are stored server-side and checked on every protected backend request.</p></div><span className="section-meta">{staff.length} STAFF</span></div>
      {staff.length===0?<div className="safety-empty">No platform staff records are configured.</div>:<div className="staff-list">{staff.map(item=><article className="staff-row" key={item.user_id}>
        <div className="staff-identity"><span className="staff-avatar">{(item.name||"S").slice(0,1).toUpperCase()}</span><div><strong>{item.name||"Unnamed operator"}</strong><span>@{item.username||"unknown"}</span><code title={item.user_id}>{item.user_id}</code></div></div>
        <div className="staff-role-cell"><strong>{item.role_key==="super_admin"?"Super administrator":label(item.role_key)}</strong><span className={item.enabled?"staff-enabled":"staff-disabled"}>{item.enabled?"ACTIVE":"DISABLED"}</span></div>
        <div className="staff-row-meta"><span>Updated {new Date(item.updated_at).toLocaleDateString("en-NG",{dateStyle:"medium"})}</span>{canManageStaff?<button className="quiet-button" type="button" onClick={()=>edit(item)}>Manage role</button>:null}</div>
      </article>)}</div>}
    </section>
{canManageStaff?    <section className="staff-panel staff-editor">
      <div><span className="section-kicker">ROLE GOVERNANCE</span><h2>Update existing staff permissions</h2><p>Select an existing operator to change their role or enabled status. Changes require a reason and are audited.</p></div>
      <form onSubmit={save} className="staff-form">
        <label>Selected staff UUID<input value={userId} onChange={event=>setUserId(event.target.value)} required pattern="[0-9a-fA-F-]{36}" placeholder="Choose Manage role above"/></label>
        <label>Role<select value={roleKey} onChange={event=>setRoleKey(event.target.value)}>{[["super_admin","Super administrator"],...roles].map(([key,name])=><option key={key} value={key}>{name}</option>)}</select></label>
        <label className="staff-enabled-toggle"><input type="checkbox" checked={enabled} onChange={event=>setEnabled(event.target.checked)}/> Staff access enabled</label>
        <label>Reason for change<textarea value={reason} onChange={event=>setReason(event.target.value)} required minLength={5} maxLength={500} rows={3} placeholder="Explain why this staff role is being changed."/></label>
        <button className="primary-button" type="submit" disabled={busy||userId.trim().length!==36||reason.trim().length<5}>Save staff permissions</button>
      </form>
    </section>:null}
    <div className="staff-security-notes"><div><strong>Independent administrator credentials</strong><p>New invitees set their own password. Credentials are scrypt-hashed in a private database table; no Render environment edit is needed for onboarding.</p></div><div><strong>Least privilege by default</strong><p>Invitations cannot grant super administrator access. Existing super administrator changes remain restricted by the PLATFORM_ADMIN_USER_IDS allowlist. Payout review and payout execution remain separately gated by the LIVE_PAYOUT_ADMIN_USER_IDS control.</p></div><div><strong>Verification before activation</strong><p>Invitations expire after 48 hours. Existing members are bound to their verified account ID; email-link invitees must verify the matching address before staff access is created.</p></div></div>
  </div>;
}
