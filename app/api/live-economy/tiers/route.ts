import { proxyAdminRequest } from "@/lib/backend/proxy";
export async function GET() { return proxyAdminRequest("/live/admin/reward-policy/tiers", "GET"); }
