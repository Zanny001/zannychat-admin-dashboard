import "server-only";
import type { User } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AdminContext =
  | { ok: true; user: User; accessToken: string; backendUrl: string }
  | { ok: false; kind: "setup" | "unauthenticated" | "forbidden" | "unavailable"; message: string };

export async function getAdminContext(): Promise<AdminContext> {
  const backendUrl = process.env.ZANNYCHAT_BACKEND_URL?.replace(/\/+$/, "");
  const supabase = await createSupabaseServerClient();
  if (!supabase || !backendUrl) {
    return { ok: false, kind: "setup", message: "Supabase Auth and the ZannyChat backend must be configured before staff access is available." };
  }
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    return { ok: false, kind: "unauthenticated", message: "Sign in with your ZannyChat staff account." };
  }
  const { data: sessionData } = await supabase.auth.getSession();
  const accessToken = sessionData.session?.access_token;
  if (!accessToken) {
    return { ok: false, kind: "unauthenticated", message: "Your staff session has expired. Sign in again." };
  }
  try {
    const response = await fetch(backendUrl + "/live/admin/reward-policy/access", {
      headers: { Authorization: "Bearer " + accessToken },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (response.status === 401) {
      return { ok: false, kind: "unauthenticated", message: "Your staff session is no longer valid. Sign in again." };
    }
    if (!response.ok) {
      return { ok: false, kind: "unavailable", message: "The ZannyChat authorization service is temporarily unavailable." };
    }
    const access = await response.json();
    if (access?.isAdmin !== true) {
      return { ok: false, kind: "forbidden", message: "This account is not on the LIVE economy administrator allowlist." };
    }
    return { ok: true, user: userData.user, accessToken, backendUrl };
  } catch {
    return { ok: false, kind: "unavailable", message: "The ZannyChat backend could not be reached. No operational data or actions are available." };
  }
}

export function adminFailureStatus(kind: Exclude<AdminContext, { ok: true }>["kind"]) {
  if (kind === "unauthenticated") return 401;
  if (kind === "forbidden") return 403;
  if (kind === "setup") return 503;
  return 502;
}
