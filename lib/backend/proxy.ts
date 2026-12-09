import "server-only";
import { NextResponse } from "next/server";
import { adminFailureStatus, getAdminContext } from "@/lib/auth/admin";
export async function proxyAdminRequest(path: string, method: "GET" | "POST" | "PATCH" | "PUT", body?: unknown) {
  const context = await getAdminContext();
  if (!context.ok) return NextResponse.json({ error: context.message }, { status: adminFailureStatus(context.kind) });
  try {
    const response = await fetch(context.backendUrl + path, {
      method, headers: { Authorization: "Bearer " + context.accessToken, ...(method !== "GET" ? { "Content-Type": "application/json" } : {}) },
      ...(method !== "GET" ? { body: JSON.stringify(body ?? {}) } : {}),
      cache: "no-store", signal: AbortSignal.timeout(15000),
    });
    const payload = await response.json().catch(() => ({ error: "The backend returned an unreadable response." }));
    return NextResponse.json(payload, { status: response.status, headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ error: "The ZannyChat backend is temporarily unavailable." }, { status: 502 }); }
}
export function isSameOriginMutation(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try { return new URL(origin).origin === new URL(request.url).origin; } catch { return false; }
}
