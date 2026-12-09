"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
type Staff={user_id:string;name:string|null;username:string|null;role_key:string;enabled:boolean;reason:string;created_at:string;updated_at:string};
const roles=[["super_admin","Super administrator"],["platform_operator","Platform operations"],["trust_safety","Trust & Safety"],["creator_operations","Creator operations"],["finance_analyst","Finance analyst"],["payout_reviewer","Payout reviewer"],["support_agent","Support agent"],["content_moderator","Content moderator"],["security_admin","Security administrator"]];
export function StaffManager({staff}:{staff:Staff[]}){
  const router=useRouter();
  const [userId,setUserId]=useState("");
  const [roleKey,setRoleKey]=useState("support_agent");
  const [enabled,setEnabled]=useState(true);
  const [reason,setReason]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState<{kind:"success"|"error";text:string}|null>(null);
  function edit(item:Staff){setUserId(item.user_id);setRoleKey(item.role_key);setEnabled(item.enabled);setReason("");setMessage(null);}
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
  return <div className="staff-manager">
    {message?<div className={"safety-flash "+message.kind} role="status">{message.text}</div>:null}
    <section className="staff-panel">
      <div className="staff-panel-head"><div><span className="section-kicker">STAFF DIRECTORY</span><h2>Authorized operators</h2><p>Platform roles are stored server-side and checked on every protected backend request.</p></div><span className="section-meta">{staff.length} STAFF</span></div>
      {staff.length===0?<div className="safety-empty">No platform staff records are configured.</div>:<div className="staff-list">{staff.map(item=><article className="staff-row" key={item.user_id}>
        <div className="staff-identity"><span className="staff-avatar">{(item.name||"S").slice(0,1).toUpperCase()}</span><div><strong>{item.name||"Unnamed operator"}</strong><span>@{item.username||"unknown"}</span><code title={item.user_id}>{item.user_id}</code></div></div>
        <div className="staff-role-cell"><strong>{roles.find(([key])=>key===item.role_key)?.[1]||item.role_key}</strong><span className={item.enabled?"staff-enabled":"staff-disabled"}>{item.enabled?"ACTIVE":"DISABLED"}</span></div>
        <div className="staff-row-meta"><span>Updated {new Date(item.updated_at).toLocaleDateString("en-NG",{dateStyle:"medium"})}</span><button className="quiet-button" type="button" onClick={()=>edit(item)}>Manage role</button></div>
      </article>)}</div>}
    </section>
    <section className="staff-panel staff-editor">
      <div><span className="section-kicker">ROLE GOVERNANCE</span><h2>Grant or update a platform role</h2><p>Enter the UUID of an existing ZannyChat profile. Changes require a reason and are written to the immutable audit ledger.</p></div>
      <form onSubmit={save} className="staff-form">
        <label>Staff user UUID<input value={userId} onChange={event=>setUserId(event.target.value)} required pattern="[0-9a-fA-F-]{36}" placeholder="Existing profile UUID"/></label>
        <label>Role<select value={roleKey} onChange={event=>setRoleKey(event.target.value)}>{roles.map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
        <label className="staff-enabled-toggle"><input type="checkbox" checked={enabled} onChange={event=>setEnabled(event.target.checked)}/> Staff access enabled</label>
        <label>Reason for change<textarea value={reason} onChange={event=>setReason(event.target.value)} required minLength={5} maxLength={500} rows={3} placeholder="Explain why this staff role is being granted or changed."/></label>
        <button className="primary-button" type="submit" disabled={busy||userId.trim().length!==36||reason.trim().length<5}>{busy?"Saving…":"Save staff permissions"}</button>
      </form>
    </section>
    <div className="staff-security-notes"><div><strong>Login credentials are separate</strong><p>This page grants platform permissions; it does not create an admin login or issue passwords. Admin login accounts remain controlled by the dedicated admin-auth configuration.</p></div><div><strong>Payout permission remains isolated</strong><p>The Payout reviewer role alone cannot review payouts. The separate LIVE_PAYOUT_ADMIN_USER_IDS backend allowlist remains mandatory. Super administrators do not inherit payout review or payout execution permission.</p></div><div><strong>Super administrator safeguard</strong><p>Granting another super administrator also requires their UUID to be in the PLATFORM_ADMIN_USER_IDS environment allowlist. The system prevents disabling or demoting the final enabled super administrator.</p></div></div>
  </div>;
}
