import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/auth/admin";
import SignInForm from "./SignInForm";
export default async function SignInPage() {
  const context = await getAdminContext();
  if (context.ok) redirect("/");
  if (context.kind === "forbidden") redirect("/access-denied");
  if (context.kind === "setup") redirect("/setup-required");
  return <main className="auth-page"><section className="auth-card">
    <Link className="brand auth-brand" href="/"><span className="brand-mark">♛</span><span><strong>ZannyChat</strong><small>CONTROL ROOM</small></span></Link>
    <span className="eyebrow">STAFF AUTHENTICATION</span><h1>Welcome<br /><em>back.</em></h1>
    <p className="hero-copy">Sign in with your ZannyChat staff account. Administrator permissions are checked independently by the backend.</p>
    <SignInForm /><p className="auth-foot">Protected operations · Audited access · No client-side role trust</p>
  </section></main>;
}
