import { NextResponse } from "next/server";
import { isSameOriginMutation, proxyAdminRequest } from "@/lib/backend/proxy";
export async function POST(request: Request, context: { params: Promise<{ streamId: string; userId: string }> }) {
  if (!isSameOriginMutation(request)) return NextResponse.json({ error: "Cross-origin mutation rejected." }, { status: 403 });
  const { streamId, userId } = await context.params;
  const body = await request.json().catch(() => null);
  if (!body || typeof body.reason !== "string") return NextResponse.json({ error: "A restoration reason is required." }, { status: 400 });
  return proxyAdminRequest("/admin/platform/live/rooms/" + encodeURIComponent(streamId) + "/participants/" + encodeURIComponent(userId) + "/restore", "POST", body);
}
