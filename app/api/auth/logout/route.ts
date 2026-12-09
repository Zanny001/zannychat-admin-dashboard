import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isSameOriginMutation } from "@/lib/backend/proxy";
export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) return NextResponse.json({ error: "Cross-origin sign-out rejected." }, { status: 403 });
  const store = await cookies();
  const token = store.get("zannychat_admin_session")?.value;
  const body = await request.json().catch(() => null);
  const alreadyRevoked = body?.alreadyRevoked === true;
  const backendUrl = process.env.ZANNYCHAT_BACKEND_URL?.replace(/\/+$/, "");
  let revocationConfirmed = !token || alreadyRevoked;
  if (token && backendUrl && !alreadyRevoked) {
    try {
      const response = await fetch(backendUrl + "/admin-auth/logout", {
        method: "POST", headers: { Authorization: "Bearer " + token },
        cache: "no-store", signal: AbortSignal.timeout(8000),
      });
      revocationConfirmed = response.ok;
    } catch { revocationConfirmed = false; }
  }
  store.set("zannychat_admin_session", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
  return NextResponse.json({ signedOut: true, revocationConfirmed }, { headers: { "Cache-Control": "no-store" } });
}
