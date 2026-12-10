import { NextResponse } from "next/server";
import { isSameOriginMutation, proxyAdminRequest } from "@/lib/backend/proxy";
export async function POST(request: Request, context: { params: Promise<{ inviteId: string }> }) {
  if (!isSameOriginMutation(request)) return NextResponse.json({ error: "Cross-origin invitation revocation rejected." }, { status: 403 });
  const { inviteId } = await context.params;
  const body = await request.json().catch(() => null);
  if (!body || typeof body.reason !== "string") return NextResponse.json({ error: "A revocation reason is required." }, { status: 400 });
  return proxyAdminRequest("/admin-auth/invitations/" + encodeURIComponent(inviteId) + "/revoke", "POST", body);
}