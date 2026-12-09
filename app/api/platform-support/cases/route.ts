import { NextResponse } from "next/server";
import { isSameOriginMutation, proxyAdminRequest } from "@/lib/backend/proxy";
export async function GET(request: Request) {
  const url = new URL(request.url);
  return proxyAdminRequest("/admin/platform/support/cases" + url.search, "GET");
}
export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) return NextResponse.json({ error: "Cross-origin mutation rejected." }, { status: 403 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid support case update." }, { status: 400 });
  return proxyAdminRequest("/admin/platform/support/cases", "POST", body);
}
