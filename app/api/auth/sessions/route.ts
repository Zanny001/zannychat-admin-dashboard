import { NextResponse } from "next/server";
import { proxyAdminRequest } from "@/lib/backend/proxy";
export async function GET() {
  return proxyAdminRequest("/admin-auth/sessions", "GET");
}
