import { NextResponse } from "next/server";
import { isSameOriginMutation, proxyAdminRequest } from "@/lib/backend/proxy";
export async function GET(_request: Request, context: { params: Promise<{ caseId: string }> }) {
  const { caseId } = await context.params;
  return proxyAdminRequest("/admin/platform/safety/cases/" + encodeURIComponent(caseId) + "/notes", "GET");
}
export async function POST(request: Request, context: { params: Promise<{ caseId: string }> }) {
  if (!isSameOriginMutation(request)) return NextResponse.json({ error: "Cross-origin mutation rejected." }, { status: 403 });
  const { caseId } = await context.params;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid internal note." }, { status: 400 });
  return proxyAdminRequest("/admin/platform/safety/cases/" + encodeURIComponent(caseId) + "/notes", "POST", body);
}
