import { NextResponse } from "next/server";
import { isSameOriginMutation, proxyAdminRequest } from "@/lib/backend/proxy";
export async function POST(request: Request, context: { params: Promise<{ sessionId: string }> }) {
  if (!isSameOriginMutation(request)) return NextResponse.json({ error: "Cross-origin session revocation rejected." }, { status: 403 });
  const { sessionId } = await context.params;
  const body = await request.json().catch(() => null);
  if (!body || typeof body.reason !== "string" || body.reason.trim().length < 5 || body.reason.trim().length > 500) {
    return NextResponse.json({ error: "Enter a revocation reason of at least 5 characters." }, { status: 400 });
  }
  return proxyAdminRequest("/admin-auth/sessions/" + encodeURIComponent(sessionId) + "/revoke", "POST", { reason: body.reason.trim() });
}
