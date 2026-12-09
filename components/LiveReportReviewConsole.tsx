"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
type LiveReport={report_id:string;stream_id:string;stream_title:string;creator_id:string;creator_name:string;creator_username:string;reporter_id:string;reporter_name:string;reporter_username:string;reason:string;details:string;status:string;created_at:string;reviewed_by:string|null;reviewed_at:string|null};
export function LiveReportReviewConsole({reports,available}:{reports:LiveReport[];available:boolean}){
  const router=useRouter();
  const [statuses,setStatuses]=useState<Record<string,string>>({});
  const [reasons,setReasons]=useState<Record<string,string>>({});
  const [busy,setBusy]=useState<string|null>(null);
  const [notice,setNotice]=useState<{kind:"success"|"error";text:string}|null>(null);
  async function review(report:LiveReport){
    setBusy(report.report_id);setNotice(null);
    try{
      const response=await fetch("/api/platform-live/reports/"+report.report_id,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({status:statuses[report.report_id]||"reviewing",reason:reasons[report.report_id]||""})});
      const payload=await response.json().catch(()=>({error:"The server returned an unreadable response."}));
      if(!response.ok)throw new Error(payload.error||"The report review could not be saved.");
      setNotice({kind:"success",text:"LIVE report review saved and audited."});router.refresh();
    }catch(error){setNotice({kind:"error",text:error instanceof Error?error.message:"The report review failed."});}
    finally{setBusy(null);}
  }
  return <section className="live-report-console">
    <div className="live-report-section-head"><div><span className="section-kicker">TRUST & SAFETY · LIVE REPORTS</span><h2>LIVE report review</h2><p>Review reports submitted against LIVE rooms. Every status change requires a reason and is recorded in the audit ledger.</p></div><span className="section-meta">{reports.length} REPORTS</span></div>
    {notice?<div className={"safety-flash "+notice.kind} role="status">{notice.text}</div>:null}
    {!available?<div className="safety-empty">LIVE report review is unavailable. No empty queue is assumed.</div>:reports.length===0?<div className="safety-empty">No LIVE reports have been submitted.</div>:<div className="live-report-list">{reports.map(report=><article className="live-report-card" key={report.report_id}>
      <div className="live-report-top"><span className="section-kicker">LIVE REPORT · {new Date(report.created_at).toLocaleString("en-NG")}</span><span className={"live-room-status "+report.status}>{report.status.toUpperCase()}</span></div>
      <h3>{report.stream_title}</h3><div className="live-report-parties"><span>Creator: {report.creator_name} (@{report.creator_username})</span><span>Reporter: {report.reporter_name} (@{report.reporter_username})</span></div>
      <div className="live-report-reason"><small>REASON · {report.reason}</small><p>{report.details}</p></div>
      {["open","reviewing"].includes(report.status)?<form className="live-report-review-form" onSubmit={event=>{event.preventDefault();void review(report);}}>
        <label>Review status<select value={statuses[report.report_id]||"reviewing"} onChange={event=>setStatuses(current=>({...current,[report.report_id]:event.target.value}))}><option value="reviewing">Reviewing</option><option value="resolved">Resolved</option><option value="dismissed">Dismissed</option></select></label>
        <label>Review reason<input value={reasons[report.report_id]||""} onChange={event=>setReasons(current=>({...current,[report.report_id]:event.target.value}))} minLength={5} maxLength={500} placeholder="Required audit reason"/></label>
        <button className="quiet-button" type="submit" disabled={busy===report.report_id||(reasons[report.report_id]||"").trim().length<5}>{busy===report.report_id?"Saving…":"Save review"}</button>
      </form>:<div className="live-report-closed">Reviewed {report.reviewed_at?new Date(report.reviewed_at).toLocaleString("en-NG"):"—"} · Reviewer {report.reviewed_by?report.reviewed_by.slice(0,8)+"…":"—"}</div>}
    </article>)}</div>}
  </section>;
}
