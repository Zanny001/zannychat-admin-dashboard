import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/auth/admin";
import { AdminShell } from "@/components/AdminShell";

type DailyActivity = { day: string; new_users: number; messages_sent: number; calls_started: number; live_streams_started: number };
type PlatformAnalytics = {
  window_days: number;
  window_start: string;
  generated_at: string;
  users: { registered_total: number; new_in_window: number; active_in_window: number; online_now: number };
  messaging: { conversations_created: number; messages_sent: number };
  calls: { started: number; accepted: number; ended: number; failed: number; duration_minutes: number };
  live: { streams_started: number; streams_ended: number; viewer_sessions: number; unique_viewers: number; gifts_sent: number; sparks_spent: number };
  community: { channels_created: number; posts_created: number; subscriptions_added: number };
  finance: {
    spark_purchases_verified: number;
    spark_purchase_gross_ngn_minor: number;
    spark_purchase_gross_by_currency_minor: Record<string, number>;
    verified_provider_fees_ngn_minor: number;
    spark_purchases_refunded: number;
    creator_payouts_requested: number;
    creator_payouts_paid: number;
    creator_payouts_paid_ngn_minor: number;
    creator_earnings_pending_ngn_minor: number;
    creator_earnings_available_ngn_minor: number;
    creator_earnings_held_ngn_minor: number;
    creator_earnings_reversed_ngn_minor: number;
  };
  support: { cases_opened: number; cases_resolved: number; cases_closed: number; median_first_response_minutes: number | null };
  trust_safety: { user_reports_received: number; channel_reports_received: number; cases_opened: number; cases_resolved: number };
  operations: { admin_actions: number; call_quality_samples: number };
  daily_activity: DailyActivity[];
};
type AnalyticsResponse = { analytics?: PlatformAnalytics | null; days?: number; observedAt?: string };

const count = (value: number | null | undefined) => value === null || value === undefined || !Number.isFinite(Number(value)) ? "—" : Number(value).toLocaleString("en-NG");
const money = (minor: number | null | undefined) => minor === null || minor === undefined || !Number.isFinite(Number(minor)) ? "—" : new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(Number(minor) / 100);
const minutes = (value: number | null | undefined) => value === null || value === undefined || !Number.isFinite(Number(value)) ? "—" : Number(value).toFixed(1) + " min";

function MetricCard({ label, value, detail }: { label: string; value: string; detail: string }) {
  return <article className="ops-metric-card"><span>{label}</span><strong>{value}</strong><small>{detail}</small></article>;
}

async function loadAnalytics(url: string, token: string, days: number): Promise<AnalyticsResponse | null> {
  try {
    const response = await fetch(url + "/admin/platform/analytics?days=" + days, {
      headers: { Authorization: "Bearer " + token },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return null;
    return await response.json() as AnalyticsResponse;
  } catch { return null; }
}

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const context = await getAdminContext();
  if (!context.ok) {
    if (context.kind === "unauthenticated") redirect("/sign-in");
    if (context.kind === "forbidden") redirect("/access-denied");
    if (context.kind === "setup") redirect("/setup-required");
    return <main className="auth-page"><section className="auth-card"><span className="eyebrow">SERVICE UNAVAILABLE</span><h1>Analytics access<br/><em>is paused.</em></h1><p className="hero-copy">{context.message}</p><Link className="primary-button link-button" href="/sign-in">Try again</Link></section></main>;
  }
  if (!context.permissions.includes("platform.analytics.read")) redirect("/access-denied");
  const params = await searchParams;
  const days = params.days === "30" ? 30 : 7;
  const response = await loadAnalytics(context.backendUrl, context.accessToken, days);
  const data = response?.analytics || null;
  const activity = data?.daily_activity || [];
  const maxActivity = Math.max(1, ...activity.flatMap(day => [day.new_users, day.messages_sent, day.calls_started, day.live_streams_started]));
  const currencyBreakdown = Object.entries(data?.finance.spark_purchase_gross_by_currency_minor || {}).filter(([currency]) => currency !== "NGN");
  const observedAt = response?.observedAt || data?.generated_at;

  return <AdminShell email={context.user.email} permissions={context.permissions} active="/analytics" breadcrumb="Platform analytics">
    <div className="people-heading"><div><span className="eyebrow"><span className="eyebrow-line"/> PLATFORM INTELLIGENCE</span><h1>Platform <em>analytics.</em></h1><p className="hero-copy">A verified, aggregate view across people, messaging, calls, LIVE, revenue, support and safety. No message content or personal account details are exposed.</p></div><div className="people-heading-meta"><span className="section-kicker">REPORTING WINDOW</span><div className="analytics-window-switch"><Link className={days===7?"active":""} href="/analytics?days=7">7 days</Link><Link className={days===30?"active":""} href="/analytics?days=30">30 days</Link></div></div></div>
    <section className="people-results analytics-status"><div className="people-results-head"><div><span className="section-kicker">DATA INTEGRITY</span><h2>{data ? "Database aggregates verified" : "Analytics source unavailable"}</h2><p>{data ? "Window begins " + new Date(data.window_start).toLocaleString("en-NG") : "The backend did not return a verified analytics payload. No estimated or placeholder metrics are shown."}</p></div><span className="section-meta">{observedAt ? "OBSERVED · " + new Date(observedAt).toLocaleTimeString("en-NG") : "NO VERIFIED SNAPSHOT"}</span></div></section>
    {!data ? <div className="people-empty"><h3>Platform analytics could not be loaded.</h3><p>Check the platform.analytics.read permission, backend deployment and migration history.</p></div> : <>
      <section className="people-results"><div className="people-results-head"><div><span className="section-kicker">PEOPLE & ACTIVITY</span><h2>Audience and engagement</h2></div><span className="section-meta">LAST {days} DAYS</span></div>
        <div className="ops-metric-grid">
          <MetricCard label="REGISTERED ACCOUNTS" value={count(data.users.registered_total)} detail="All registered accounts"/>
          <MetricCard label="NEW ACCOUNTS" value={count(data.users.new_in_window)} detail="Created in selected window"/>
          <MetricCard label="ACTIVE ACCOUNTS" value={count(data.users.active_in_window)} detail="Presence activity in selected window"/>
          <MetricCard label="ONLINE NOW" value={count(data.users.online_now)} detail="Active presence within five minutes"/>
          <MetricCard label="CONVERSATIONS" value={count(data.messaging.conversations_created)} detail="Created in selected window"/>
          <MetricCard label="MESSAGES SENT" value={count(data.messaging.messages_sent)} detail="Non-deleted message records; content not accessed"/>
        </div>
      </section>
      <section className="people-results"><div className="people-results-head"><div><span className="section-kicker">DAILY ACTIVITY</span><h2>Engagement trend</h2><p>Daily new accounts, messages, calls and LIVE starts.</p></div><span className="section-meta">{activity.length} DAILY BUCKETS</span></div>
        <div className="analytics-chart-legend"><span><i className="users"/>New accounts</span><span><i className="messages"/>Messages</span><span><i className="calls"/>Calls</span><span><i className="live"/>LIVE starts</span></div>
        <div className={days===30?"analytics-chart analytics-chart-30":"analytics-chart"}>{activity.map(day=> <div className="analytics-day" key={day.day}><div className="analytics-bars" aria-label={day.day + " activity"}>
          <span className="analytics-bar users" style={{height:day.new_users>0?Math.max(3,day.new_users/maxActivity*100)+"%":"0%"}} title={"New accounts: "+day.new_users}/>
          <span className="analytics-bar messages" style={{height:day.messages_sent>0?Math.max(3,day.messages_sent/maxActivity*100)+"%":"0%"}} title={"Messages: "+day.messages_sent}/>
          <span className="analytics-bar calls" style={{height:day.calls_started>0?Math.max(3,day.calls_started/maxActivity*100)+"%":"0%"}} title={"Calls: "+day.calls_started}/>
          <span className="analytics-bar live" style={{height:day.live_streams_started>0?Math.max(3,day.live_streams_started/maxActivity*100)+"%":"0%"}} title={"LIVE starts: "+day.live_streams_started}/>
        </div><small>{new Date(day.day+"T00:00:00Z").toLocaleDateString("en-NG",{day:"2-digit",month:"short",timeZone:"UTC"})}</small></div>)}</div>
      </section>
      <section className="people-results"><div className="people-results-head"><div><span className="section-kicker">CALLS & LIVE</span><h2>Real-time experiences</h2></div><span className="section-meta">LAST {days} DAYS</span></div>
        <div className="ops-metric-grid">
          <MetricCard label="CALLS STARTED" value={count(data.calls.started)} detail={count(data.calls.accepted)+" accepted · "+count(data.calls.ended)+" ended"}/>
          <MetricCard label="FAILED CALLS" value={count(data.calls.failed)} detail={minutes(data.calls.duration_minutes)+" total connected duration"}/>
          <MetricCard label="LIVE STREAMS STARTED" value={count(data.live.streams_started)} detail={count(data.live.streams_ended)+" ended in window"}/>
          <MetricCard label="UNIQUE LIVE VIEWERS" value={count(data.live.unique_viewers)} detail={count(data.live.viewer_sessions)+" viewer sessions"}/>
          <MetricCard label="GIFTS SENT" value={count(data.live.gifts_sent)} detail={count(data.live.sparks_spent)+" Sparks spent"}/>
          <MetricCard label="COMMUNITY POSTS" value={count(data.community.posts_created)} detail={count(data.community.channels_created)+" channels created · "+count(data.community.subscriptions_added)+" subscriptions"}/>
        </div>
      </section>
      <section className="people-results"><div className="people-results-head"><div><span className="section-kicker">FINANCE & CREATOR ECONOMY</span><h2>Verified transaction aggregates</h2><p>Purchase totals are gross viewer spend; provider fees are shown separately. No currency conversion or payout settlement is inferred.</p></div><span className="section-meta">NGN MINOR UNITS REPORTED AS ₦</span></div>
        <div className="ops-metric-grid">
          <MetricCard label="VERIFIED SPARK PURCHASES" value={count(data.finance.spark_purchases_verified)} detail={count(data.finance.spark_purchases_refunded)+" refunded purchases in window"}/>
          <MetricCard label="VERIFIED PURCHASE GROSS" value={money(data.finance.spark_purchase_gross_ngn_minor)} detail="NGN only; paid and not refunded"/>
          <MetricCard label="VERIFIED PROVIDER FEES" value={money(data.finance.verified_provider_fees_ngn_minor)} detail="NGN fees marked verified"/>
          <MetricCard label="CREATOR PAYOUTS PAID" value={count(data.finance.creator_payouts_paid)} detail={money(data.finance.creator_payouts_paid_ngn_minor)+" paid in window"}/>
          <MetricCard label="CREATOR EARNINGS AVAILABLE" value={money(data.finance.creator_earnings_available_ngn_minor)} detail="Ledger entries created in window"/>
          <MetricCard label="PAYOUT REQUESTS" value={count(data.finance.creator_payouts_requested)} detail="Creator payout requests opened in window"/>
          <MetricCard label="CREATOR EARNINGS PENDING" value={money(data.finance.creator_earnings_pending_ngn_minor)} detail="Pending ledger entries created in window"/>
          <MetricCard label="CREATOR EARNINGS HELD" value={money(data.finance.creator_earnings_held_ngn_minor)} detail="Risk-held ledger entries created in window"/>
          <MetricCard label="CREATOR EARNINGS REVERSED" value={money(data.finance.creator_earnings_reversed_ngn_minor)} detail="Reversal entries created in window"/>
        </div>
        {currencyBreakdown.length>0?<p className="form-hint">Other verified purchase currencies are kept separate: {currencyBreakdown.map(([currency,minor])=>currency+" "+count(minor)+" minor units").join(" · ")}</p>:null}
      </section>
      <section className="people-results"><div className="people-results-head"><div><span className="section-kicker">TRUST, SAFETY & SUPPORT</span><h2>Service and safety workload</h2></div><span className="section-meta">LAST {days} DAYS</span></div>
        <div className="ops-metric-grid">
          <MetricCard label="USER REPORTS" value={count(data.trust_safety.user_reports_received)} detail="Report submissions received"/>
          <MetricCard label="CHANNEL REPORTS" value={count(data.trust_safety.channel_reports_received)} detail="Post and comment reports received"/>
          <MetricCard label="SAFETY CASES OPENED" value={count(data.trust_safety.cases_opened)} detail={count(data.trust_safety.cases_resolved)+" resolved or dismissed"}/>
          <MetricCard label="SUPPORT CASES OPENED" value={count(data.support.cases_opened)} detail={count(data.support.cases_resolved)+" resolved · "+count(data.support.cases_closed)+" closed"}/>
          <MetricCard label="MEDIAN FIRST RESPONSE" value={minutes(data.support.median_first_response_minutes)} detail="Support cases with a staff response"/>
          <MetricCard label="SUCCESSFUL ADMIN ACTIONS" value={count(data.operations.admin_actions)} detail={count(data.operations.call_quality_samples)+" call quality samples in window"}/>
        </div>
      </section>
    </>}
    <footer className="page-footer"><span>© ZannyChat · Platform Intelligence</span><span>AGGREGATE DATA · AUDITED ACCESS · NO CONTENT INSPECTION</span></footer>
  </AdminShell>;
}
