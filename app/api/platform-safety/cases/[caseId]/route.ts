import { NextResponse } from "next/server";
import { isSameOriginMutation, proxyAdminRequest } from "@/lib/backend/proxy";
export async function PATCH(request: Request, context: { params: Promise<{ caseId: string }> }) {
  if (!isSameOriginMutation(request)) return NextResponse.json({ error: "Cross-origin mutation rejected." }, { status: 403 });
  const { caseId } = await context.params;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid case update." }, { status: 400 });
  return proxyAdminRequest("/admin/platform/safety/cases/" + encodeURIComponent(caseId), "PATCH", body);
}
