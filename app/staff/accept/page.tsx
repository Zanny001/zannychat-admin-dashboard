"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";

export default function AcceptStaffInvitationPage(){
  const locationSnapshot=useSyncExternalStore(
    (notify)=>{window.addEventListener("hashchange",notify);return ()=>window.removeEventListener("hashchange",notify);},
    ()=>window.location.search+"|"+window.location.hash,
    ()=>""
  );
  const [search,hash]=locationSnapshot.split("|");
  const inviteId=new URLSearchParams(search||"").get("inviteId")||"";
  const accessToken=new URLSearchParams((hash||"").replace(/^#/,"")).get("access_token")||"";
  const ready=locationSnapshot!=="";
  const [password,setPassword]=useState("");
  const [confirm,setConfirm]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState<{kind:"success"|"error";text:string}|null>(null);
  useEffect(()=>{
    if(accessToken) window.history.replaceState(null,"",window.location.pathname+window.location.search);
  },[accessToken]);
  async function submit(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();setMessage(null);
    if(password.length<16){setMessage({kind:"error",text:"Use at least 16 characters for your administrator password."});return;}
    if(password!==confirm){setMessage({kind:"error",text:"The passwords do not match."});return;}
    setBusy(true);
    try{
      const response=await fetch("/api/staff-invitations/accept",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({inviteId,accessToken,password})});
      const payload=await response.json().catch(()=>({error:"The server returned an unreadable response."}));
      if(!response.ok)throw new Error(payload.error||"Invitation acceptance failed.");
      setMessage({kind:"success",text:"Your staff account is active. Sign in with your invited email and the password you just created."});
      setPassword("");setConfirm("");
    }catch(error){setMessage({kind:"error",text:error instanceof Error?error.message:"Invitation acceptance failed."});}
    finally{setBusy(false);}
  }
  return <main className="auth-page"><section className="auth-card">
    <div className="eyebrow"><span className="eyebrow-line"/> ZANNYCHAT ADMINISTRATION</div>
    <h1>Activate your <em>staff access.</em></h1>
    <p className="hero-copy">Verify your invitation and create a private administrator password. Your platform permissions become active only after this step succeeds.</p>
    {!ready?<p className="form-hint">Checking invitation link…</p>:!inviteId||!accessToken?<div className="people-empty compact"><h3>Invitation verification is incomplete.</h3><p>Open the latest invitation email on this device. If the link has expired, ask a platform administrator to send a new one.</p></div>:<form className="staff-form" onSubmit={submit}>
      <label>Administrator password<input type="password" value={password} onChange={event=>setPassword(event.target.value)} required minLength={16} maxLength={256} autoComplete="new-password" placeholder="At least 16 characters"/></label>
      <label>Confirm password<input type="password" value={confirm} onChange={event=>setConfirm(event.target.value)} required minLength={16} maxLength={256} autoComplete="new-password" placeholder="Enter the same password again"/></label>
      <span className="form-hint">Use a unique password. It is stored as a salted scrypt hash and is separate from your normal ZannyChat password.</span>
      <button className="primary-button" type="submit" disabled={busy||password.length<16||password!==confirm}>{busy?"Activating…":"Verify and activate staff access"}</button>
    </form>}
    {message?<div className={"safety-flash "+message.kind} role="status">{message.text}{message.kind==="success"?<> <Link href="/sign-in">Go to administrator sign in</Link></>:null}</div>:null}
    <p className="form-hint">This invitation is single-use and expires after 48 hours. Never share the invitation link or your password.</p>
  </section></main>;
}
