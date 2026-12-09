import { proxyAdminRequest } from "@/lib/backend/proxy";
export async function GET() {
  return proxyAdminRequest("/admin/platform/support/assignees", "GET");
}
