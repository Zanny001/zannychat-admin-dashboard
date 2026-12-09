import { NextResponse } from "next/server";
import { isSameOriginMutation, proxyAdminRequest } from "@/lib/backend/proxy";
export async function POST(request: Request, context: { params: Promise<{ caseId: string }> }) {
  if (!isSameOriginMutation(request)) return NextResponse.json({ error: "Cross-origin mutation rejected." }, { status: 403 });
  const { caseId } = await context.params;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || typeof body.body !== "string") return NextResponse.json({ error: "Invalid support message." }, { status: 400 });
  return proxyAdminRequest("/admin/platform/support/cases/" + encodeURIComponent(caseId) + "/messages", "POST", body);
}
