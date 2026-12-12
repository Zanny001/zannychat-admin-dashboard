import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/auth/admin";
import { readBackendJson } from "@/lib/backend/read";
import { AdminShell } from "@/components/AdminShell";

type Creator = { creator_id: string; name: string; username: string; total_streams: number; active_streams: number; last_stream_at: string | null; tier_key: string | null; creator_share_bps: number | null };
type Directory = { creators?: Creator[]; pagination?: { limit: number; offset: number; total: number | null; hasMore: boolean | null }; observedAt?: string };
const tierName = (key: string | null) => key === "elite" ? "Elite" : key === "high_performing" ? "Verified high-performing" : key === "legacy" ? "Historical policy" : key ? key.replaceAll("_"," ") : "Standard";
export default async function CreatorsPage({ searchParams }: { searchParams: Promise<{ q?: string; offset?: string }> }) {
  const context = await getAdminContext();
  if (!context.ok) {
    if (context.kind === "unauthenticated") redirect("/sign-in");
    if (context.kind === "forbidden") redirect("/access-denied");
    if (context.kind === "setup") redirect("/setup-required");
    return <main className="auth-page"><section className="auth-card"><h1>Creator operations <em>unavailable.</em></h1><p className="hero-copy">{context.message}</p><Link className="primary-button link-button" href="/">Return to command centre</Link></section></main>;
  }
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const rawOffset = Number(params.offset || 0);
  const offset = Number.isInteger(rawOffset) && rawOffset >= 0 && rawOffset <= 10000 ? rawOffset : 0;
  const directory = query.length === 0 || query.length >= 2 && query.length <= 64
    ? await readBackendJson<Directory>(context.backendUrl,context.accessToken,"/admin/platform/creators?limit=25&offset="+offset+(query?"&q="+encodeURIComponent(query):""))
    : null;
  const creators = directory?.creators || [];
  const total = directory?.pagination?.total;
  const previous = offset>0?"/creators?"+new URLSearchParams({q:query,offset:String(Math.max(0,offset-25))}).toString():null;
  const next = directory?.pagination?.hasMore===true?"/creators?"+new URLSearchParams({q:query,offset:String(offset+25)}).toString():null;
  return <AdminShell email={context.user.email} permissions={context.permissions} active="/creators" breadcrumb="Creator operations">
    <div className="people-heading">
      <div><div className="eyebrow"><span className="eyebrow-line" /> CREATOR INTELLIGENCE</div><h1>Creator <em>operations.</em></h1><p className="hero-copy">A verified view of creators identified by LIVE activity, earnings ledger records or reviewed tier assignments.</p></div>
      <div className="people-seal"><span>✧</span><small>CREATOR<br/>OVERSIGHT</small></div><Link className="primary-button link-button" href="/creators/verification">Review publisher applications</Link>
    </div>
    <section className="people-search-panel">
      <div><span className="section-kicker">CREATOR LOOKUP</span><h2>Find a creator</h2><p>Results include profile identity, LIVE stream activity and assigned creator tier. Earnings and payout details remain in their separately permissioned finance modules.</p></div>
      <form className="people-search" action="/creators" method="get"><label htmlFor="creator-query">Name or username</label><div className="people-search-row"><input id="creator-query" name="q" minLength={2} maxLength={64} defaultValue={query} placeholder="Search creators" autoComplete="off"/><button className="primary-button" type="submit">Search creators</button></div><span className="form-hint">Leave empty to view all creators. Search requires at least 2 characters.</span></form>
    </section>
    {directory===null?<section className="people-empty"><span className="section-kicker">DATA SOURCE UNAVAILABLE</span><h3>Creator records could not be retrieved.</h3><p>No empty directory is assumed. Check platform-admin access and creator data availability.</p></section>:<section className="people-results">
      <div className="people-results-head"><div><span className="section-kicker">CREATOR DIRECTORY</span><h2>{total===null||total===undefined?creators.length+" creators on this page":total.toLocaleString("en-NG")+" creators identified"}</h2></div><span className="section-meta">OBSERVED {directory.observedAt?new Date(directory.observedAt).toLocaleTimeString("en-NG"):"TIME UNKNOWN"}</span></div>
      {creators.length===0?<div className="people-empty compact"><h3>No creators match this search.</h3><p>Try another name or username.</p></div>:<div className="people-table-wrap"><table className="people-table creator-table"><thead><tr><th>CREATOR</th><th>CREATOR TIER</th><th>LIVE STREAMS</th><th>ACTIVE NOW</th><th>LAST STREAM</th><th>IDENTIFIER</th></tr></thead><tbody>{creators.map(creator=><tr key={creator.creator_id}><td><div className="person-cell"><span className="person-avatar">{(creator.name||"C").slice(0,1).toUpperCase()}</span><strong>{creator.name||"Unnamed creator"}<small>@{creator.username}</small></strong></div></td><td><span className="creator-tier">{tierName(creator.tier_key)}</span></td><td>{creator.total_streams.toLocaleString("en-NG")}</td><td><span className={creator.active_streams>0?"person-presence online":"person-presence"}><i/>{creator.active_streams.toLocaleString("en-NG")}</span></td><td>{creator.last_stream_at?new Date(creator.last_stream_at).toLocaleDateString("en-NG",{dateStyle:"medium"}):"No stream date"}</td><td><code title={creator.creator_id}>{creator.creator_id.slice(0,8)}…{creator.creator_id.slice(-4)}</code></td></tr>)}</tbody></table></div>}
      <div className="people-pagination"><span>{offset+1}–{offset+creators.length}{total!==null&&total!==undefined?" of "+total:""}</span><div>{previous?<Link className="quiet-button" href={previous}>Previous</Link>:<span className="quiet-button disabled">Previous</span>}{next?<Link className="quiet-button" href={next}>Next</Link>:<span className="quiet-button disabled">Next</span>}</div></div>
    </section>}
    <section className="people-guardrail"><span className="section-kicker">FINANCIAL PERMISSION BOUNDARY</span><p>This directory does not display earnings amounts, payout profiles, bank details or transfer identifiers. Creator revenue policy and payout review remain separate and independently permissioned.</p></section>
  </AdminShell>;
}
