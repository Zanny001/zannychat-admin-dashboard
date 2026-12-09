import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/auth/admin";
import SignInForm from "./SignInForm";
export default async function SignInPage({searchParams}:{searchParams:Promise<{revocation?:string}>}) {
  const context = await getAdminContext();
  if (context.ok) redirect("/");
  if (context.kind === "forbidden") redirect("/access-denied");
  if (context.kind === "setup") redirect("/setup-required");
  const params = await searchParams;
  return <main className="auth-page"><section className="auth-card">
    <Link className="brand auth-brand" href="/"><span className="brand-mark">♛</span><span><strong>ZannyChat</strong><small>CONTROL ROOM</small></span></Link>
    <span className="eyebrow">INDEPENDENT ADMIN AUTHENTICATION</span><h1>Welcome<br /><em>back.</em></h1>
    <p className="hero-copy">Sign in with your dedicated ZannyChat administrator credentials. This login is separate from your ZannyChat app and Supabase account.</p>
    {params.revocation === "unconfirmed" ? <div className="safety-flash error" role="status">You are signed out on this device, but the backend could not confirm revocation. The previous session remains time-limited; sign in again only after checking your connection.</div> : null}
    <SignInForm /><p className="auth-foot">Private admin session · Backend verified · No shared app password</p>
  </section></main>;
}
