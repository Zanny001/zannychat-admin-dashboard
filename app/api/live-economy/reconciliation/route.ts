import { proxyAdminRequest } from "@/lib/backend/proxy";
export async function GET() { return proxyAdminRequest("/live/admin/economy-reconciliation", "GET"); }
