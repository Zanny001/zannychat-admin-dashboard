import { proxyAdminRequest } from "@/lib/backend/proxy";
export async function GET(_request: Request, context: { params: Promise<{ streamId: string }> }) {
  const { streamId } = await context.params;
  return proxyAdminRequest("/admin/platform/live/rooms/" + encodeURIComponent(streamId) + "/participants", "GET");
}
