import Link from "next/link";
export default function AccessDeniedPage() {
  return <main className="auth-page"><section className="auth-card"><span className="brand-mark">♛</span><span className="eyebrow">ACCESS CONTROL</span><h1>Access <em>restricted.</em></h1><p className="hero-copy">Your account is authenticated, but it is not authorized for LIVE economy administration. Ask an authorized operator to review the staff allowlist. Payout-review permission is separate.</p><Link className="primary-button link-button" href="/sign-in">Return to sign in</Link></section></main>;
}
