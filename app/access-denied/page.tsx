import Link from "next/link";
export default function AccessDeniedPage() {
  return <main className="auth-page"><section className="auth-card"><span className="brand-mark">♛</span><span className="eyebrow">ACCESS CONTROL</span><h1>Access <em>restricted.</em></h1><p className="hero-copy">Your administrator session is authenticated, but your staff role does not grant the required finance permission. Ask an authorized super administrator to review your role access. Payout-review permission remains separate.</p><Link className="primary-button link-button" href="/sign-in">Return to sign in</Link></section></main>;
}
