import { NextResponse } from "next/server";
import { isSameOriginMutation } from "@/lib/backend/proxy";
export const runtime = "nodejs";
export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) return NextResponse.json({ error: "Cross-origin invitation acceptance rejected." }, { status: 403 });
  const backendUrl = process.env.ZANNYCHAT_BACKEND_URL?.replace(/\/+$/, "");
  if (!backendUrl) return NextResponse.json({ error: "Invitation service is not configured." }, { status: 503 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body.inviteId !== "string" || typeof body.accessToken !== "string" || typeof body.password !== "string") {
    return NextResponse.json({ error: "Invalid invitation acceptance." }, { status: 400 });
  }
  try {
    const response = await fetch(backendUrl + "/admin-auth/invitations/accept", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      cache: "no-store", signal: AbortSignal.timeout(15000),
    });
    const payload = await response.json().catch(() => ({ error: "The backend returned an unreadable response." }));
    return NextResponse.json(payload, { status: response.status, headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "The invitation service is temporarily unavailable." }, { status: 502 });
  }
}