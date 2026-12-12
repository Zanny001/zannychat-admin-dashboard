import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/auth/admin";
import { AdminShell } from "@/components/AdminShell";
import { VerificationQueue } from "@/components/VerificationQueue";

export default async function CreatorVerificationPage() {
  const context = await getAdminContext();
  if (!context.ok) {
    if (context.kind === "unauthenticated") redirect("/sign-in");
    if (context.kind === "forbidden") redirect("/access-denied");
    if (context.kind === "setup") redirect("/setup-required");
    return <main className="auth-page"><section className="auth-card"><h1>Publisher verification <em>unavailable.</em></h1><p className="hero-copy">{context.message}</p><Link className="primary-button link-button" href="/creators">Return to creator operations</Link></section></main>;
  }
  if (!context.permissions.includes("creator.verification.read")) redirect("/access-denied");
  return <AdminShell email={context.user.email} permissions={context.permissions} active="/creators/verification" breadcrumb="Publisher verification">
    <div className="people-heading">
      <div><div className="eyebrow"><span className="eyebrow-line" /> CREATOR TRUST & IDENTITY</div><h1>Publisher <em>verification.</em></h1><p className="hero-copy">A controlled review workspace for creator and business identity evidence, approval decisions and verified publisher badges.</p></div>
      <div className="people-seal"><span>♛</span><small>TRUSTED<br/>PUBLISHERS</small></div>
    </div>
    <div className="verification-guardrail"><strong>Evidence handling</strong><span>Documents are stored in a private bucket. Reviewer links expire after five minutes. Every review decision is written to the platform audit trail.</span></div>
    <VerificationQueue canReview={context.permissions.includes("creator.verification.review")} />
  </AdminShell>;
}
