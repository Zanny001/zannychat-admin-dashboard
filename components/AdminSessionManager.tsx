"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
type Session={session_id:string;issued_at:string;expires_at:string;last_seen_at:string|null;revoked_at:string|null;revoked_reason:string|null;current:boolean;state:"active"|"expired"|"revoked"};
export function AdminSessionManager({sessions}:{sessions:Session[]}){
 const router=useRouter();const [reasons,setReasons]=useState<Record<string,string>>({});const [busy,setBusy]=useState<string|null>(null);const [notice,setNotice]=useState<{kind:"success"|"error";text:string}|null>(null);
 async function revoke(session:Session){
  const reason=(reasons[session.session_id]||"").trim();if(reason.length<5){setNotice({kind:"error",text:"Enter a reason of at least 5 characters."});return;}
  setBusy(session.session_id);setNotice(null);
  try{
   const response=await fetch("/api/auth/sessions/"+encodeURIComponent(session.session_id)+"/revoke",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({reason})});
   const payload=await response.json().catch(()=>({error:"The server returned an unreadable response."}));
   if(!response.ok)throw new Error(payload.error||"Session revocation failed.");
   if(payload.currentSession){
    await fetch("/api/auth/logout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({alreadyRevoked:true}),cache:"no-store"});
    router.replace("/sign-in");router.refresh();return;
   }
   setNotice({kind:"success",text:"Session revoked. The change has been written to the admin audit trail."});setReasons(current=>({...current,[session.session_id]:""}));router.refresh();
  }catch(error){setNotice({kind:"error",text:error instanceof Error?error.message:"Session revocation failed."});}
  finally{setBusy(null);}
 }
 return <div className="session-manager">
  {notice?<div className={"safety-flash "+notice.kind} role="status">{notice.text}</div>:null}
  <section className="staff-panel">
   <div className="staff-panel-head"><div><span className="section-kicker">SIGNED-IN ADMINISTRATOR</span><h2>Session inventory</h2><p>Review sessions issued to your administrator account. Revocation is immediate for new requests and is recorded in the audit ledger.</p></div><span className="section-meta">{sessions.filter(s=>s.state==="active").length} ACTIVE</span></div>
   {sessions.length===0?<div className="safety-empty">No registered administrator sessions were returned.</div>:<div className="staff-list">{sessions.map(session=><article className="staff-row session-row" key={session.session_id}>
    <div className="staff-identity"><span className="staff-avatar">⌁</span><div><strong>{session.current?"This device / browser":"Administrator session"}</strong><span>Issued {new Date(session.issued_at).toLocaleString("en-NG",{dateStyle:"medium",timeStyle:"short"})}</span><code title={session.session_id}>{session.session_id}</code></div></div>
    <div className="staff-role-cell"><strong className={"session-state "+session.state}>{session.state.toUpperCase()}</strong>{session.current?<span className="staff-enabled">CURRENT SESSION</span>:null}<span>Expires {new Date(session.expires_at).toLocaleString("en-NG",{dateStyle:"medium",timeStyle:"short"})}</span></div>
    <div className="session-revoke-cell">{session.state==="active"?<><label htmlFor={"reason-"+session.session_id}>Reason for revocation</label><textarea id={"reason-"+session.session_id} value={reasons[session.session_id]||""} onChange={event=>setReasons(current=>({...current,[session.session_id]:event.target.value}))} rows={2} maxLength={500} placeholder="e.g. Device no longer trusted"/><button className="quiet-button danger-button" type="button" disabled={busy!==null||(reasons[session.session_id]||"").trim().length<5} onClick={()=>revoke(session)}>{busy===session.session_id?"Revoking…":session.current?"Revoke & sign out":"Revoke session"}</button></>:<span className="section-meta">{session.revoked_at?"Revoked "+new Date(session.revoked_at).toLocaleString("en-NG",{dateStyle:"medium",timeStyle:"short"}):"Expired"}</span>}</div>
   </article>)}</div>}
  </section>
  <div className="staff-security-notes"><div><strong>Immediate access invalidation</strong><p>New independent-admin sessions are checked against the private server-side registry on every protected request. Revoked sessions cannot continue using the dashboard.</p></div><div><strong>Token confidentiality</strong><p>The registry stores a one-way hash of the session identifier, not the bearer token. The browser never receives registry secrets or service-role credentials.</p></div><div><strong>Audit accountability</strong><p>Session creation and revocation are written to the append-only administrator audit ledger with a reason for every revocation.</p></div></div>
 </div>;
}
