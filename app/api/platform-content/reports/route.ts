import { proxyAdminRequest } from "@/lib/backend/proxy";
export async function GET(request: Request) {
  const url = new URL(request.url);
  return proxyAdminRequest("/admin/platform/content/reports" + url.search, "GET");
}
