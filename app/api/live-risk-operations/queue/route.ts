import { proxyAdminRequest } from "@/lib/backend/proxy";
export async function GET() { return proxyAdminRequest("/live/admin/risk-operations/queue", "GET"); }
