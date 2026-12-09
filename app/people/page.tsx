import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/auth/admin";
import { readBackendJson } from "@/lib/backend/read";
import { AdminShell } from "@/components/AdminShell";

type Person = { id: string; name: string; username: string; avatar_color: string; online: boolean; created_at: string };
type Directory = { users?: Person[]; pagination?: { limit: number; offset: number; total: number | null; hasMore: boolean | null }; observedAt?: string };

export default async function PeoplePage({ searchParams }: { searchParams: Promise<{ q?: string; offset?: string }> }) {
  const context = await getAdminContext();
  if (!context.ok) {
    if (context.kind === "unauthenticated") redirect("/sign-in");
    if (context.kind === "forbidden") redirect("/access-denied");
    if (context.kind === "setup") redirect("/setup-required");
    return <main className="auth-page"><section className="auth-card"><h1>People directory <em>unavailable.</em></h1><p className="hero-copy">{context.message}</p><Link className="primary-button link-button" href="/">Return to command centre</Link></section></main>;
  }
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const rawOffset = Number(params.offset || 0);
  const offset = Number.isInteger(rawOffset) && rawOffset >= 0 && rawOffset <= 10000 ? rawOffset : 0;
  const directory = query.length >= 2 && query.length <= 64
    ? await readBackendJson<Directory>(context.backendUrl, context.accessToken, "/admin/platform/users?q=" + encodeURIComponent(query) + "&limit=25&offset=" + offset)
    : null;
  const users = directory?.users || [];
  const total = directory?.pagination?.total;
  const previous = offset > 0 ? "/people?q=" + encodeURIComponent(query) + "&offset=" + Math.max(0, offset - 25) : null;
  const next = directory?.pagination?.hasMore === true ? "/people?q=" + encodeURIComponent(query) + "&offset=" + (offset + 25) : null;

  return <AdminShell email={context.user.email} permissions={context.permissions} active="/people" breadcrumb="People directory">
    <div className="people-heading">
      <div><div className="eyebrow"><span className="eyebrow-line" /> PEOPLE INTELLIGENCE</div><h1>People <em>directory.</em></h1><p className="hero-copy">Find accounts and creators using verified profile records. This first release is read-only; no account changes are implied.</p></div>
      <div className="people-seal"><span>♙</span><small>IDENTITY<br/>LOOKUP</small></div>
    </div>
    <section className="people-search-panel">
      <div><span className="section-kicker">GLOBAL PROFILE LOOKUP</span><h2>Search ZannyChat accounts</h2><p>Search by display name or username. Email addresses, private status text and message content are intentionally excluded.</p></div>
      <form className="people-search" action="/people" method="get">
        <label htmlFor="people-query">Name or username</label>
        <div className="people-search-row"><input id="people-query" name="q" minLength={2} maxLength={64} defaultValue={query} placeholder="e.g. Zanny or zanny001" autoComplete="off"/><button className="primary-button" type="submit">Search directory</button></div>
        <span className="form-hint">Enter at least 2 characters. Results are paginated and server-filtered.</span>
      </form>
    </section>
    {query.length < 2 ? <section className="people-empty"><span className="section-kicker">READY WHEN YOU ARE</span><h3>Start with a name or username.</h3><p>The directory queries only the profile fields required for account identification.</p></section>
      : directory === null ? <section className="people-empty"><span className="section-kicker">DATA SOURCE UNAVAILABLE</span><h3>We could not retrieve the directory.</h3><p>No empty result is assumed. Check platform-admin access and backend availability, then retry.</p></section>
      : <section className="people-results">
        <div className="people-results-head"><div><span className="section-kicker">SEARCH RESULTS</span><h2>{total === null || total === undefined ? users.length + " profiles on this page" : total.toLocaleString("en-NG") + " matching profiles"}</h2></div><span className="section-meta">UPDATED {directory.observedAt ? new Date(directory.observedAt).toLocaleTimeString("en-NG") : "TIME UNKNOWN"}</span></div>
        {users.length === 0 ? <div className="people-empty compact"><h3>No matching profiles found.</h3><p>Try another spelling or username.</p></div> : <div className="people-table-wrap"><table className="people-table"><thead><tr><th>PROFILE</th><th>USERNAME</th><th>ACCOUNT CREATED</th><th>ACTIVITY</th><th>IDENTIFIER</th><th>DETAILS</th></tr></thead><tbody>{users.map(user => <tr key={user.id}><td><div className="person-cell"><span className="person-avatar" style={{ background: user.avatar_color || "#51417e" }}>{(user.name || "U").slice(0,1).toUpperCase()}</span><strong>{user.name || "Unnamed account"}</strong></div></td><td>@{user.username}</td><td>{new Date(user.created_at).toLocaleDateString("en-NG",{dateStyle:"medium"})}</td><td><span className={user.online ? "person-presence online" : "person-presence"}><i/>{user.online ? "Online" : "Not online"}</span></td><td><code title={user.id}>{user.id.slice(0,8)}…{user.id.slice(-4)}</code></td><td><Link className="quiet-button" href={"/people/"+user.id}>Open profile</Link></td></tr>)}</tbody></table></div>}
        <div className="people-pagination"><span>{offset + 1}–{offset + users.length}{total !== null && total !== undefined ? " of " + total : ""}</span><div>{previous ? <Link className="quiet-button" href={previous}>Previous</Link> : <span className="quiet-button disabled">Previous</span>}{next ? <Link className="quiet-button" href={next}>Next</Link> : <span className="quiet-button disabled">Next</span>}</div></div>
      </section>}
    <section className="people-guardrail"><span className="section-kicker">ACCESS & PRIVACY</span><p>This directory is protected by platform-admin authorization, backend rate limiting and server-side field selection. Account suspension, deletion and enforcement controls are not exposed until their audited workflows are implemented.</p></section>
  </AdminShell>;
}
