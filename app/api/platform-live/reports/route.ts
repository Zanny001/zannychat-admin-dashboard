import { proxyAdminRequest } from "@/lib/backend/proxy";
export async function GET(request: Request) {
  const url = new URL(request.url);
  return proxyAdminRequest("/admin/platform/live/reports" + url.search, "GET");
}
