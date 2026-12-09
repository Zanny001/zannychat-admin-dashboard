import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/auth/admin";
import { readBackendJson } from "@/lib/backend/read";
import { AdminShell } from "@/components/AdminShell";
import { LiveReportReviewConsole } from "@/components/LiveReportReviewConsole";
import { LiveParticipantManager } from "@/components/LiveParticipantManager";
import { LiveRoomTermination } from "@/components/LiveRoomTermination";

type Room = { stream_id: string; creator_id: string; creator_name: string; creator_username: string; title: string; category: string; experience_mode: string; visibility: string; status: string; started_at: string; ended_at: string | null; active_participants: number; report_count: number };
type Directory = { rooms?: Room[]; pagination?: { limit: number; offset: number; total: number | null; hasMore: boolean | null }; observedAt?: string };
type LiveReport = { report_id: string; stream_id: string; stream_title: string; creator_id: string; creator_name: string; creator_username: string; reporter_id: string; reporter_name: string; reporter_username: string; reason: string; details: string; status: string; created_at: string; reviewed_by: string | null; reviewed_at: string | null };
type LiveReportsResponse = { reports?: LiveReport[] };
export default async function LiveOperationsPage({searchParams}:{searchParams:Promise<{q?:string;status?:string;offset?:string}>}) {
  const context=await getAdminContext();
  if(!context.ok){
    if(context.kind==="unauthenticated")redirect("/sign-in");
    if(context.kind==="forbidden")redirect("/access-denied");
    if(context.kind==="setup")redirect("/setup-required");
    return <main className="auth-page"><section className="auth-card"><h1>LIVE operations <em>unavailable.</em></h1><p className="hero-copy">{context.message}</p><Link className="primary-button link-button" href="/">Return to command centre</Link></section></main>;
  }
  const params=await searchParams;
  const query=typeof params.q==="string"?params.q.trim():"";
  const status=params.status==="live"||params.status==="ended"?params.status:"";
  const rawOffset=Number(params.offset||0);
  const offset=Number.isInteger(rawOffset)&&rawOffset>=0&&rawOffset<=10000?rawOffset:0;
  const [directory, liveReportsData] = await Promise.all([
    query.length===0||query.length>=2&&query.length<=64
      ?readBackendJson<Directory>(context.backendUrl,context.accessToken,"/admin/platform/live/rooms?limit=25&offset="+offset+(query?"&q="+encodeURIComponent(query):"")+(status?"&status="+status:""))
      :Promise.resolve(null),
    readBackendJson<LiveReportsResponse>(context.backendUrl,context.accessToken,"/admin/platform/live/reports?limit=25&offset=0"),
  ]);
  const rooms=directory?.rooms||[];
  const canModerateParticipants=context.permissions.includes("live.participants.moderate");
  const canTerminateRooms=context.permissions.includes("live.rooms.terminate");
  const total=directory?.pagination?.total;
  const next=directory?.pagination?.hasMore===true?"/live-operations?"+new URLSearchParams({q:query,status,offset:String(offset+25)}).toString():null;
  const previous=offset>0?"/live-operations?"+new URLSearchParams({q:query,status,offset:String(Math.max(0,offset-25))}).toString():null;
  return <AdminShell email={context.user.email} permissions={context.permissions} active="/live-operations" breadcrumb="LIVE operations">
    <div className="live-ops-heading">
      <div><div className="eyebrow"><span className="eyebrow-line"/> LIVE PLATFORM OVERSIGHT</div><h1>LIVE <em>operations.</em></h1><p className="hero-copy">Monitor room inventory, creator activity, participant presence and reported sessions. Authorized Trust & Safety staff can perform audited, room-scoped participant removal and viewer restoration.</p></div>
      <div className="live-ops-seal"><span>◉</span><small>ROOM<br/>INTELLIGENCE</small></div>
    </div>
    <section className="live-ops-filter">
      <div><span className="section-kicker">ROOM DIRECTORY</span><h2>Find a LIVE session</h2><p>Search by room title, creator name or username. Internal media room identifiers and credentials are never displayed.</p></div>
      <form className="people-search" action="/live-operations" method="get">
        <label htmlFor="live-q">Creator or room title</label>
        <div className="live-ops-controls"><input id="live-q" name="q" minLength={2} maxLength={64} defaultValue={query} placeholder="Search LIVE rooms"/><select name="status" defaultValue={status}><option value="">All statuses</option><option value="live">Live now</option><option value="ended">Ended</option></select><button className="primary-button" type="submit">Apply filters</button></div>
        <span className="form-hint">Leave search empty to browse all rooms. Search requires at least 2 characters.</span>
      </form>
    </section>
    {directory===null?<section className="people-empty"><span className="section-kicker">DATA SOURCE UNAVAILABLE</span><h3>LIVE room records could not be retrieved.</h3><p>No empty room list is assumed. Check platform-admin access and backend availability.</p></section>:<section className="people-results">
      <div className="people-results-head"><div><span className="section-kicker">LIVE ROOM INVENTORY</span><h2>{total===null||total===undefined?rooms.length+" rooms on this page":total.toLocaleString("en-NG")+" matching rooms"}</h2></div><span className="section-meta">OBSERVED {directory.observedAt?new Date(directory.observedAt).toLocaleTimeString("en-NG"):"TIME UNKNOWN"}</span></div>
      {rooms.length===0?<div className="people-empty compact"><h3>No rooms match these filters.</h3><p>Try another creator, title or status.</p></div>:<div className="people-table-wrap"><table className="people-table live-ops-table"><thead><tr><th>ROOM / CREATOR</th><th>MODE & CATEGORY</th><th>STATUS</th><th>PARTICIPANTS</th><th>REPORTS</th><th>STARTED</th><th>ROOM ACTIONS</th></tr></thead><tbody>{rooms.map(room=><tr key={room.stream_id}><td><div className="live-room-cell"><strong>{room.title}</strong><span>{room.creator_name} · @{room.creator_username}</span><code title={room.stream_id}>{room.stream_id.slice(0,8)}…{room.stream_id.slice(-4)}</code></div></td><td><span className="live-mode">{room.experience_mode.replaceAll("_"," ")}</span><small className="live-category">{room.category.replaceAll("_"," ")} · {room.visibility}</small></td><td><span className={"live-room-status "+room.status}>{room.status.toUpperCase()}</span></td><td>{room.active_participants.toLocaleString("en-NG")}</td><td><span className={room.report_count>0?"live-report-count flagged":"live-report-count"}>{room.report_count.toLocaleString("en-NG")}</span></td><td>{new Date(room.started_at).toLocaleDateString("en-NG",{dateStyle:"medium"})}</td><td><div className="live-room-action-stack"><LiveParticipantManager streamId={room.stream_id} canModerate={canModerateParticipants}/><LiveRoomTermination streamId={room.stream_id} roomStatus={room.status} canTerminate={canTerminateRooms}/></div></td></tr>)}</tbody></table></div>}
      <div className="people-pagination"><span>{offset+1}–{offset+rooms.length}{total!==null&&total!==undefined?" of "+total:""}</span><div>{previous?<Link className="quiet-button" href={previous}>Previous</Link>:<span className="quiet-button disabled">Previous</span>}{next?<Link className="quiet-button" href={next}>Next</Link>:<span className="quiet-button disabled">Next</span>}</div></div>
    </section>}
    <LiveReportReviewConsole reports={liveReportsData?.reports||[]} available={liveReportsData!==null}/>
    <section className="people-guardrail"><span className="section-kicker">LIVE SAFETY BOUNDARY</span><p>This screen never exposes LiveKit room names or media tokens. Participant removal is scoped to one LIVE room, requires a reason, blocks re-entry and attempts a LiveKit disconnect. Viewer restoration is audited. Guest stage access requires a new creator invitation. Whole-room termination is restricted to super admins, requires a reason and audit event, ends the stream through the atomic lifecycle RPC, stops replay Egress, deletes the LiveKit room and exposes a retry state when cleanup is incomplete.</p></section>
  </AdminShell>;
}
