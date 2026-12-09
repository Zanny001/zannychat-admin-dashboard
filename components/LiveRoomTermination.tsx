"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function LiveRoomTermination({streamId,roomStatus,canTerminate}:{streamId:string;roomStatus:string;canTerminate:boolean}){
 const router=useRouter();
 const [confirm,setConfirm]=useState(false);
 const [reason,setReason]=useState("");
 const [busy,setBusy]=useState(false);
 const [retryAvailable,setRetryAvailable]=useState(false);
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");
 if(!canTerminate||!(roomStatus==="live"||retryAvailable))return null;
 async function submit(){
  if(reason.trim().length<5||busy)return;
  setBusy(true);setError("");setNotice("");
  try{
   const response=await fetch("/api/platform-live/rooms/"+encodeURIComponent(streamId)+"/terminate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({reason:reason.trim()})});
   const data=await response.json().catch(()=>({}));
   if(!response.ok){
    if(data.cleanupPending===true){setRetryAvailable(true);setConfirm(false);setNotice("The room has ended, but media cleanup is incomplete. Retry cleanup from this control.");setReason("");router.refresh();return;}
    throw new Error(data.error||"LIVE room termination failed.");
   }
   setRetryAvailable(false);setConfirm(false);setReason("");
   setNotice(data.alreadyEnded?"Room cleanup completed.":"LIVE room ended and media cleanup completed.");
   router.refresh();
  }catch(e){setError(e instanceof Error?e.message:"LIVE room termination failed.");}
  finally{setBusy(false);}
 }
 return <div className="live-room-termination">
  {!confirm?<button type="button" className="live-action-danger" onClick={()=>{setConfirm(true);setError("");}}> {retryAvailable?"Retry cleanup":"End room"} </button>:null}
  {notice?<p className="live-room-termination-notice" role="status">{notice}</p>:null}
  {error?<p className="live-room-termination-error" role="alert">{error}</p>:null}
  {confirm?<div className="live-participant-confirm live-room-termination-confirm">
   <strong>{retryAvailable?"Retry LIVE media cleanup?":"Terminate this entire LIVE room?"}</strong>
   <p>{retryAvailable?"The broadcast is already ended. This retries replay Egress shutdown and LiveKit room deletion; it does not create a second end event.":"This ends the broadcast for everyone, stops active replay Egress, deletes the LiveKit room and records an audited reason. This does not suspend the creator or participants."}</p>
   <label>Reason for termination<input value={reason} onChange={e=>setReason(e.target.value)} maxLength={500} placeholder="Required for the audit trail"/></label>
   <div><button type="button" className="quiet-button" onClick={()=>setConfirm(false)} disabled={busy}>Cancel</button><button type="button" className="live-action-danger" onClick={submit} disabled={busy||reason.trim().length<5}>{busy?"Working…":"Confirm end room"}</button></div>
  </div>:null}
 </div>;
}
