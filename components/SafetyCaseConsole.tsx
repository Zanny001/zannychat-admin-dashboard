"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

type Report = { report_id: string; reporter_id: string; reporter_name: string | null; reporter_username: string | null; reported_user_id: string; reported_name: string | null; reported_username: string | null; reason: string; created_at: string; case_id: string | null; case_status: string | null; case_severity: string | null; status_id?: string | null; status_text?: string | null; status_media_kind?: string | null; status_created_at?: string | null; status_expires_at?: string | null };
type SafetyCase = { case_id: string; report_id: string; status: string; severity: string; category: string; assigned_to: string | null; created_at: string; updated_at: string; reporter_name: string | null; reporter_username: string | null; reported_name: string | null; reported_username: string | null; report_reason: string };
type Note = { note_id: string; author_id: string; note: string; created_at: string };
type Assignee = { user_id: string; name: string | null; username: string | null; role_key: string };
const statuses = ["new","triage","investigating","escalated","resolved","dismissed"];
const severities = ["low","medium","high","critical"];
const categories = ["harassment","spam","impersonation","fraud","harmful_content","other"];
async function postJson(url: string, method: "POST" | "PATCH", body: unknown) {
  const response = await fetch(url,{method,headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  const payload = await response.json().catch(()=>({error:"The server returned an unreadable response."}));
  if(!response.ok) throw new Error(payload.error || "The operation could not be completed.");
  return payload;
}
export function SafetyCaseConsole({reports,cases,assignees,assigneesAvailable,canManageSafety,reportsAvailable,casesAvailable}:{reports:Report[];cases:SafetyCase[];assignees:Assignee[];assigneesAvailable:boolean;canManageSafety:boolean;reportsAvailable:boolean;casesAvailable:boolean}) {
  const router=useRouter();
  const [busy,setBusy]=useState<string|null>(null);
  const [message,setMessage]=useState<{kind:"success"|"error";text:string}|null>(null);
  const [nextStatus,setNextStatus]=useState<Record<string,string>>({});
  const [assignedToByCase,setAssignedToByCase]=useState<Record<string,string>>({});
  const [reasons,setReasons]=useState<Record<string,string>>({});
  const [notes,setNotes]=useState<Record<string,string>>({});
  const [reportDrafts,setReportDrafts]=useState<Record<string,{severity:string;category:string}>>({});
  const [noteHistory,setNoteHistory]=useState<Record<string,Note[]>>({});
  const [notesLoading,setNotesLoading]=useState<string|null>(null);
  async function run(key:string,task:()=>Promise<unknown>,success:string):Promise<boolean>{
    setBusy(key);setMessage(null);
    try{await task();setMessage({kind:"success",text:success});router.refresh();return true;}
    catch(error){setMessage({kind:"error",text:error instanceof Error?error.message:"The operation failed."});return false;}
    finally{setBusy(null);}
  }
  async function loadNotes(caseId:string){
    setNotesLoading(caseId);setMessage(null);
    try{const response=await fetch("/api/platform-safety/cases/"+caseId+"/notes",{cache:"no-store"});const payload=await response.json();if(!response.ok)throw new Error(payload.error||"Notes could not be loaded.");setNoteHistory(current=>({...current,[caseId]:payload.notes||[]}));}
    catch(error){setMessage({kind:"error",text:error instanceof Error?error.message:"Notes could not be loaded."});}
    finally{setNotesLoading(null);}
  }
  return <div className="safety-console">
    {message?<div className={"safety-flash "+message.kind} role="status">{message.text}</div>:null}
    <section className="safety-section">
      <div className="safety-section-head"><div><span className="section-kicker">REPORT INTAKE</span><h2>Incoming reports</h2><p>Original reports remain unchanged. Convert a report into a tracked staff case to begin investigation.</p></div><span className="section-meta">{reports.length} ON THIS PAGE</span></div>
      {!reportsAvailable?<div className="safety-empty">The report intake service is unavailable. No empty queue is assumed.</div>:reports.length===0?<div className="safety-empty">No reports are present in this page of the intake queue.</div>:<div className="safety-report-list">{reports.map(report=><article className="safety-report" key={report.report_id}>
        <div className="safety-report-head"><span className="safety-report-label">{report.status_id?"STATUS REPORT":"USER REPORT"} · {new Date(report.created_at).toLocaleString("en-NG")}</span><span className={report.case_id?"safety-case-tag":"safety-new-tag"}>{report.case_id?"CASE "+report.case_status?.toUpperCase():"NOT IN CASE"}</span></div>
        <div className="safety-parties"><div><small>REPORTED BY</small><strong>{report.reporter_name||"Unknown profile"}</strong><span>@{report.reporter_username||"unknown"}</span></div><span className="safety-arrow">→</span><div><small>REPORTED ACCOUNT</small><strong>{report.reported_name||"Unknown profile"}</strong><span>@{report.reported_username||"unknown"}</span></div></div>
        <div className="safety-reason"><small>REPORTED REASON</small><p>{report.reason}</p></div>
        {report.status_id?<div className="safety-reason"><small>STATUS EVIDENCE · {(report.status_media_kind||"text").toUpperCase()}{report.status_created_at?" · "+new Date(report.status_created_at).toLocaleString("en-NG"):""}</small>{report.status_text?.trim()?<p>{report.status_text}</p>:<p>Status text is unavailable. This report may refer to image/video media or content that has since expired.</p>}<code title={report.status_id}>STATUS {report.status_id.slice(0,8)}…{report.status_id.slice(-4)}</code>{report.status_expires_at?<small>Original expiry: {new Date(report.status_expires_at).toLocaleString("en-NG")}</small>:null}</div>:null}
        <div className="safety-report-foot"><code title={report.report_id}>REPORT {report.report_id.slice(0,8)}…{report.report_id.slice(-4)}</code>{!report.case_id?<div className="safety-create-controls"><label>Severity<select value={reportDrafts[report.report_id]?.severity||"medium"} onChange={event=>setReportDrafts(current=>({...current,[report.report_id]:{severity:event.target.value,category:current[report.report_id]?.category||"other"}}))}>{severities.map(value=><option key={value} value={value}>{value}</option>)}</select></label><label>Category<select value={reportDrafts[report.report_id]?.category||"other"} onChange={event=>setReportDrafts(current=>({...current,[report.report_id]:{severity:current[report.report_id]?.severity||"medium",category:event.target.value}}))}>{categories.map(value=><option key={value} value={value}>{value.replaceAll("_"," ")}</option>)}</select></label><button className="primary-button" disabled={busy===report.report_id} onClick={()=>run(report.report_id,()=>postJson("/api/platform-safety/cases","POST",{reportId:report.report_id,severity:reportDrafts[report.report_id]?.severity||"medium",category:reportDrafts[report.report_id]?.category||"other"}),"A safety case has been created and audited.")}>{busy===report.report_id?"Creating…":"Create investigation case"}</button></div>:<span className="safety-case-tag">TRACKED CASE</span>}</div>
      </article>)}</div>}
    </section>
    <section className="safety-section">
      <div className="safety-section-head"><div><span className="section-kicker">INVESTIGATION WORKSPACE</span><h2>Tracked safety cases</h2><p>Update case status with a documented reason. Internal notes are private and append-only.</p></div><span className="section-meta">{cases.length} CASES</span></div>
      {!casesAvailable?<div className="safety-empty">The case service is unavailable. No empty case history is assumed.</div>:cases.length===0?<div className="safety-empty">No investigation cases have been opened yet.</div>:<div className="safety-case-list">{cases.map(item=><article className="safety-case" key={item.case_id}>
        <div className="safety-case-head"><div><span className="section-kicker">CASE {item.case_id.slice(0,8).toUpperCase()}</span><h3>{item.reported_name||"Reported account"} <span>@{item.reported_username||"unknown"}</span></h3></div><span className={"safety-severity "+item.severity}>{item.severity.toUpperCase()}</span></div>
        <p className="safety-case-reason">{item.report_reason}</p>
        <div className="safety-case-meta"><span>Reporter: {item.reporter_name||"Unknown"} (@{item.reporter_username||"unknown"})</span><span>Category: {item.category.replaceAll("_"," ")}</span><span>Updated: {new Date(item.updated_at).toLocaleString("en-NG")}</span></div>
        <form className="safety-update-form" onSubmit={event=>{event.preventDefault();const reason=reasons[item.case_id]||"";const assignedTo=assignedToByCase[item.case_id];const changes={status:nextStatus[item.case_id]||item.status,reason,...(assignedTo!==undefined?{assignedTo}:{})};run(item.case_id,()=>postJson("/api/platform-safety/cases/"+item.case_id,"PATCH",changes),"Case changes saved and audited.");}}>
          <label>Status<select value={nextStatus[item.case_id]||item.status} onChange={event=>setNextStatus(current=>({...current,[item.case_id]:event.target.value}))}>{statuses.map(status=><option key={status} value={status}>{status.replaceAll("_"," ")}</option>)}</select></label>
          {canManageSafety&&assigneesAvailable?<label>Assign to<select value={assignedToByCase[item.case_id]??item.assigned_to??""} onChange={event=>setAssignedToByCase(current=>({...current,[item.case_id]:event.target.value}))}><option value="" disabled>Select eligible staff…</option>{item.assigned_to&&!assignees.some(person=>person.user_id===item.assigned_to)?<option value={item.assigned_to} disabled>Existing assignment · {item.assigned_to.slice(0,8)}</option>:null}{assignees.map(person=><option key={person.user_id} value={person.user_id}>{person.name||person.username||person.user_id.slice(0,8)} · {person.role_key.replaceAll("_"," ")}</option>)}</select></label>:null}
          <label>Reason for change<input value={reasons[item.case_id]||""} onChange={event=>setReasons(current=>({...current,[item.case_id]:event.target.value}))} minLength={5} maxLength={500} placeholder="Required for audit trail"/></label>
          <button className="quiet-button" type="submit" disabled={busy===item.case_id||!(reasons[item.case_id]||"").trim()}>Save case changes</button>
        </form>
        {canManageSafety&&!assigneesAvailable?<p className="safety-assignee-unavailable">Staff assignment directory is unavailable. Existing case ownership is unchanged.</p>:null}
        <form className="safety-note-form" onSubmit={event=>{event.preventDefault();const note=notes[item.case_id]||"";void run(item.case_id+":note",()=>postJson("/api/platform-safety/cases/"+item.case_id+"/notes","POST",{note}),"Internal note saved to the append-only case history.").then(ok=>{if(ok)setNotes(current=>({...current,[item.case_id]:""}));});}}>
          <label>Internal case note<textarea value={notes[item.case_id]||""} onChange={event=>setNotes(current=>({...current,[item.case_id]:event.target.value}))} minLength={3} maxLength={2000} rows={2} placeholder="Record investigation context for authorized staff only."/></label>
          <button className="quiet-button" type="submit" disabled={busy===item.case_id+":note"||(notes[item.case_id]||"").trim().length<3}>Add internal note</button>
        </form>
        <div className="safety-note-history"><button type="button" className="safety-history-toggle" onClick={()=>loadNotes(item.case_id)} disabled={notesLoading===item.case_id}>{notesLoading===item.case_id?"Loading notes…":"View internal note history"}</button>{noteHistory[item.case_id]?<div className="safety-note-list">{noteHistory[item.case_id].length===0?<p>No internal notes have been added.</p>:noteHistory[item.case_id].map(note=><article key={note.note_id}><p>{note.note}</p><small>{new Date(note.created_at).toLocaleString("en-NG")} · Author {note.author_id.slice(0,8)}…</small></article>)}</div>:null}</div>
      </article>)}</div>}
    </section>
  </div>;
}
