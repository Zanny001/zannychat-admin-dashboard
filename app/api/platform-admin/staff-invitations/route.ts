import { NextResponse } from "next/server";
import { isSameOriginMutation, proxyAdminRequest } from "@/lib/backend/proxy";
export async function GET() { return proxyAdminRequest("/admin-auth/invitations", "GET"); }
export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) return NextResponse.json({ error: "Cross-origin invitation rejected." }, { status: 403 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid invitation." }, { status: 400 });
  return proxyAdminRequest("/admin-auth/invitations", "POST", body);
}