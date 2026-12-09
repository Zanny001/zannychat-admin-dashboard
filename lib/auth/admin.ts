import "server-only";
import { cookies } from "next/headers";
export type AdminActor = { email: string; role: "admin" };
export type AdminContext =
  | { ok: true; user: AdminActor; accessToken: string; backendUrl: string; permissions: string[] }
  | { ok: false; kind: "setup" | "unauthenticated" | "forbidden" | "unavailable"; message: string };
export async function getAdminContext(): Promise<AdminContext> {
  const backendUrl = process.env.ZANNYCHAT_BACKEND_URL?.replace(/\/+$/, "");
  if (!backendUrl) return { ok: false, kind: "setup", message: "The ZannyChat backend URL is not configured for independent administrator authentication." };
  const store = await cookies();
  const accessToken = store.get("zannychat_admin_session")?.value;
  if (!accessToken) return { ok: false, kind: "unauthenticated", message: "Sign in with your dedicated ZannyChat administrator credentials." };
  try {
    const headers = { Authorization: "Bearer " + accessToken };
    const sessionResponse = await fetch(backendUrl + "/admin-auth/session", { headers, cache: "no-store", signal: AbortSignal.timeout(10000) });
    if (sessionResponse.status === 401) return { ok: false, kind: "unauthenticated", message: "Your administrator session expired or was disabled. Sign in again." };
    if (!sessionResponse.ok) return { ok: false, kind: "unavailable", message: "The administrator authentication service is temporarily unavailable." };
    const session = await sessionResponse.json();
    const accessResponse = await fetch(backendUrl + "/admin/platform/access", { headers, cache: "no-store", signal: AbortSignal.timeout(10000) });
    if (accessResponse.status === 401) return { ok: false, kind: "unauthenticated", message: "Your administrator session is no longer valid. Sign in again." };
    if (!accessResponse.ok) return { ok: false, kind: "unavailable", message: "The platform administrator authorization service is temporarily unavailable." };
    const access = await accessResponse.json();
    if (access?.isAdmin !== true) return { ok: false, kind: "forbidden", message: "This administrator identity is not authorized for platform operations." };
    const permissions = Array.isArray(access?.permissions) ? access.permissions.filter((value: unknown): value is string => typeof value === "string") : [];
    return { ok: true, user: { email: session?.admin?.email || "Authorized administrator", role: "admin" }, accessToken, backendUrl, permissions };
  } catch { return { ok: false, kind: "unavailable", message: "The ZannyChat backend could not be reached. No operational data or actions are available." }; }
}
export function adminFailureStatus(kind: Exclude<AdminContext, { ok: true }>["kind"]) {
  if (kind === "unauthenticated") return 401;
  if (kind === "forbidden") return 403;
  if (kind === "setup") return 503;
  return 502;
}
