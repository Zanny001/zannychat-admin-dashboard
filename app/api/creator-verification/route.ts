import { NextRequest, NextResponse } from "next/server";
import { isSameOriginMutation, proxyAdminRequest } from "@/lib/backend/proxy";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const applicationId = params.get("applicationId");
  if (applicationId) {
    if (!/^[0-9a-f-]{36}$/i.test(applicationId)) return NextResponse.json({ error: "Invalid application identifier." }, { status: 400 });
    return proxyAdminRequest("/admin/creator-verification/applications/" + encodeURIComponent(applicationId) + "/evidence", "GET");
  }
  const status = params.get("status") || "submitted";
  const limit = Math.min(50, Math.max(1, Number(params.get("limit") || 25)));
  const offset = Math.min(10000, Math.max(0, Number(params.get("offset") || 0)));
  if (!Number.isInteger(limit) || !Number.isInteger(offset)) return NextResponse.json({ error: "Invalid queue pagination." }, { status: 400 });
  return proxyAdminRequest("/admin/creator-verification/applications?status=" + encodeURIComponent(status) + "&limit=" + limit + "&offset=" + offset, "GET");
}

export async function PATCH(request: NextRequest) {
  if (!isSameOriginMutation(request)) return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body.applicationId !== "string" || !/^[0-9a-f-]{36}$/i.test(body.applicationId)) {
    return NextResponse.json({ error: "Invalid application identifier." }, { status: 400 });
  }
  return proxyAdminRequest("/admin/creator-verification/applications/" + encodeURIComponent(body.applicationId), "PATCH", {
    decision: body.decision,
    reason: body.reason,
    reviewerNotes: body.reviewerNotes ?? null,
  });
}
