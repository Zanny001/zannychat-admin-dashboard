import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/auth/admin";
import { readBackendJson } from "@/lib/backend/read";
import { AdminShell } from "@/components/AdminShell";
import { PayoutVerificationQueue } from "@/components/PayoutVerificationQueue";

type Review = {
  creator_id: string;
  verification_status: string;
  verification_provider: string | null;
  verified_at: string | null;
  payout_hold: boolean;
  updated_at: string;
};

export default async function LivePayoutReviewPage() {
  const context = await getAdminContext();
  if (!context.ok) {
    if (context.kind === "unauthenticated") redirect("/sign-in");
    if (context.kind === "forbidden") redirect("/access-denied");
    if (context.kind === "setup") redirect("/setup-required");
    return <main className="auth-page"><section className="auth-card"><h1>Payout verification <em>unavailable.</em></h1><p className="hero-copy">{context.message}</p><Link className="primary-button link-button" href="/">Return to command centre</Link></section></main>;
  }

  if (!context.permissions.includes("finance.payouts.review")) redirect("/access-denied");

  const access = await readBackendJson<{ isAdmin?: boolean }>(
    context.backendUrl, context.accessToken, "/live/admin/payout-review/access",
  );
  if (access?.isAdmin !== true) {
    if (access === null) return <main className="auth-page"><section className="auth-card"><h1>Payout verification <em>unavailable.</em></h1><p className="hero-copy">The payout-review permission service did not return a verifiable response. No creator identity decision can be made.</p><Link className="primary-button link-button" href="/">Return to command centre</Link></section></main>;
    redirect("/access-denied");
  }

  const queue = await readBackendJson<{ reviews?: Review[] }>(
    context.backendUrl, context.accessToken, "/live/admin/payout-review/queue",
  );

  return <AdminShell email={context.user.email} permissions={context.permissions} active="/live-payout-review" breadcrumb="Payout verification">
    <div className="content">
      <div className="eyebrow"><span className="eyebrow-line" /> LIVE CREATOR FINANCE</div>
      <div className="hero-row"><div><h1>Verify with <em>care.</em></h1><p className="hero-copy">Review creator payout identity status, record verification evidence and apply payout holds with a traceable staff decision.</p></div></div>
      <section className="connection-banner"><div className="connection-icon">◇</div><div className="connection-text"><strong>Verification is not a payment approval</strong><span>This workspace records creator payout-profile verification only. It does not approve a withdrawal, release creator funds or initiate a Paystack transfer. Those controls remain separately gated.</span></div><span className="status-tag">REVIEW ONLY</span></section>
      <PayoutVerificationQueue reviews={queue?.reviews || []} available={queue !== null} />
      <footer className="page-footer"><span>© ZannyChat · Creator payout verification</span><span>RESTRICTED FINANCE PERMISSION · AUDITED DECISIONS</span></footer>
    </div>
  </AdminShell>;
}
