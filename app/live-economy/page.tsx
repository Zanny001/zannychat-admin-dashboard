import Link from "next/link";
export default function LiveEconomyPage() {
  return <main className="module-page">
    <Link className="back-link" href="/">← Back to overview</Link>
    <div className="eyebrow"><span className="eyebrow-line" /> LIVE OPERATIONS</div>
    <h1>LIVE <em>economy.</em></h1>
    <p className="hero-copy">A single audited workspace for Sparks, gift settlement, creator revenue and withdrawals.</p>
    <section className="connection-banner"><div className="connection-icon">◈</div><div className="connection-text"><strong>Backend connection required</strong><span>No financial data or actions are simulated in this preview. The next integration connects to the authenticated ZannyChat backend and its existing reconciliation, creator earnings, reward-policy and payout-review services.</span></div><span className="status-tag">READ ONLY · OFFLINE</span></section>
    <div className="policy-preview"><span className="section-kicker">APPROVED REVENUE-SHARE DIRECTION</span><h2>Creator-first economics</h2><div className="share-grid"><div><strong>75<span>%</span></strong><label>Creator · standard</label></div><div><strong>77<span>%</span></strong><label>Creator · verified high-performing</label></div><div><strong>80<span>%</span></strong><label>Creator · elite</label></div></div><p>Rates apply to net settled gift revenue. Qualification thresholds, clearance period and minimum withdrawal remain unconfigured; no rule is active and no payout gate is changed by this preview.</p></div>
  </main>;
}
