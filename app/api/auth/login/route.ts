import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isSameOriginMutation } from "@/lib/backend/proxy";

export const runtime = "nodejs";
export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) return NextResponse.json({ error: "Cross-origin sign-in rejected." }, { status: 403 });
  const backendUrl = process.env.ZANNYCHAT_BACKEND_URL?.replace(/\\/+$/, "");
  if (!backendUrl) return NextResponse.json({ error: "Administrator authentication is not configured." }, { status: 503 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body.email !== "string" || typeof body.password !== "string") {
    return NextResponse.json({ error: "Enter your administrator email and password." }, { status: 400 });
  }
  try {
    const response = await fetch(backendUrl + "/admin-auth/login", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: body.email, password: body.password }),
      cache: "no-store", signal: AbortSignal.timeout(12000),
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok || typeof payload?.accessToken !== "string" || !Number.isInteger(payload?.expiresIn)) {
      return NextResponse.json({ error: payload?.error || "Administrator sign-in could not be completed." }, { status: response.status || 502 });
    }
    const store = await cookies();
    store.set("zannychat_admin_session", payload.accessToken, {
      httpOnly: true, secure: process.env.NODE_ENV === "production",
      sameSite: "strict", path: "/", maxAge: Math.min(payload.expiresIn, 7200),
    });
    return NextResponse.json({ authenticated: true, admin: payload.admin }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "The authentication service is unavailable. Please retry." }, { status: 502 });
  }
}
