import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/auth/admin";
import { readBackendJson } from "@/lib/backend/read";
import { AdminShell } from "@/components/AdminShell";
import { ContentReportReviewConsole } from "@/components/ContentReportReviewConsole";
type Channel={channel_id:string;title:string;owner_id:string;owner_name:string;owner_username:string;is_private:boolean;created_at:string;updated_at:string;subscriber_count:number;post_count:number;open_report_count:number};
type ChannelsResponse={channels?:Channel[];pagination?:{total:number|null};observedAt?:string};
type Report={report_id:string;channel_id:string;channel_title:string;post_id:string|null;comment_id:string|null;target_type:string;target_author_id:string|null;target_author_name:string|null;target_author_username:string|null;reporter_id:string;reporter_name:string|null;reporter_username:string|null;reason:string;details:string|null;content_excerpt:string|null;status:string;created_at:string;reviewed_by:string|null;reviewed_at:string|null};
type ReportsResponse={reports?:Report[]};
export default async function ContentPage({searchParams}:{searchParams:Promise<{q?:string}>}){
  const context=await getAdminContext();
  if(!context.ok){if(context.kind==="unauthenticated")redirect("/sign-in");if(context.kind==="forbidden")redirect("/access-denied");if(context.kind==="setup")redirect("/setup-required");return <main className="auth-page"><section className="auth-card"><h1>Content operations <em>unavailable.</em></h1><p className="hero-copy">{context.message}</p><Link className="primary-button link-button" href="/">Return to command centre</Link></section></main>;}
  const params=await searchParams;const query=typeof params.q==="string"?params.q.trim():"";
  const [channelsData,reportsData]=await Promise.all([
    query.length===0||query.length>=2&&query.length<=64?readBackendJson<ChannelsResponse>(context.backendUrl,context.accessToken,"/admin/platform/channels?limit=25&offset=0"+(query?"&q="+encodeURIComponent(query):"")):Promise.resolve(null),
    readBackendJson<ReportsResponse>(context.backendUrl,context.accessToken,"/admin/platform/content/reports?limit=25&offset=0"),
  ]);
  const channels=channelsData?.channels||[];
  return <AdminShell email={context.user.email} permissions={context.permissions} active="/content" breadcrumb="Channels & content">
    <div className="content-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> CHANNELS, POSTS & COMMUNITY HEALTH</div><h1>Content <em>operations.</em></h1><p className="hero-copy">Oversee channel inventory and investigate reported posts or comments with bounded evidence and audited decisions.</p></div><div className="content-seal"><span>▣</span><small>COMMUNITY<br/>OVERSIGHT</small></div></div>
    <section className="content-policy-banner"><strong>Review-first moderation</strong><p>Report review records a decision but does not delete content, suspend a channel or punish an account. Those actions require separate enforcement workflows and permission scopes.</p></section>
    <section className="content-channel-section">
      <div className="content-section-head"><div><span className="section-kicker">CHANNEL INVENTORY</span><h2>Channels & publishers</h2><p>Channel privacy, owner, subscribers, posts and open reports.</p></div><span className="section-meta">{channelsData?.pagination?.total??channels.length} CHANNELS</span></div>
      <form className="content-search" action="/content" method="get"><input name="q" minLength={2} maxLength={64} defaultValue={query} placeholder="Search channel or owner"/><button className="primary-button" type="submit">Search channels</button></form>
      {channelsData===null?<div className="safety-empty">Channel inventory is unavailable. No empty directory is assumed.</div>:channels.length===0?<div className="safety-empty">No channels match this search.</div>:<div className="people-table-wrap"><table className="people-table content-table"><thead><tr><th>CHANNEL</th><th>OWNER</th><th>VISIBILITY</th><th>SUBSCRIBERS</th><th>POSTS</th><th>OPEN REPORTS</th></tr></thead><tbody>{channels.map(channel=><tr key={channel.channel_id}><td><strong>{channel.title}</strong><small className="content-channel-id">{channel.channel_id.slice(0,8)}…{channel.channel_id.slice(-4)}</small></td><td>{channel.owner_name}<small className="content-channel-id">@{channel.owner_username}</small></td><td><span className={channel.is_private?"content-private":"content-public"}>{channel.is_private?"PRIVATE":"PUBLIC"}</span></td><td>{channel.subscriber_count.toLocaleString("en-NG")}</td><td>{channel.post_count.toLocaleString("en-NG")}</td><td><span className={channel.open_report_count>0?"live-report-count flagged":"live-report-count"}>{channel.open_report_count.toLocaleString("en-NG")}</span></td></tr>)}</tbody></table></div>}
    </section>
    <ContentReportReviewConsole reports={reportsData?.reports||[]} available={reportsData!==null}/>
    <section className="people-guardrail"><span className="section-kicker">CONTENT PRIVACY BOUNDARY</span><p>Only authorized content staff can view report evidence. Evidence excerpts are capped at 500 characters. This console does not expose private message conversations, delete posts or change channel ownership.</p></section>
  </AdminShell>;
}
