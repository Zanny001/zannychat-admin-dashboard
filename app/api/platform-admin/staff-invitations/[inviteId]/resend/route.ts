import { NextResponse } from "next/server";
import { isSameOriginMutation, proxyAdminRequest } from "@/lib/backend/proxy";
export async function POST(request: Request, context: { params: Promise<{ inviteId: string }> }) {
  if (!isSameOriginMutation(request)) return NextResponse.json({ error: "Cross-origin invitation resend rejected." }, { status: 403 });
  const { inviteId } = await context.params;
  return proxyAdminRequest("/admin-auth/invitations/" + encodeURIComponent(inviteId) + "/resend", "POST", {});
}
