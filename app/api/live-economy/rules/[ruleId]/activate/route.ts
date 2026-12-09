import { NextResponse } from "next/server";
import { isSameOriginMutation, proxyAdminRequest } from "@/lib/backend/proxy";
export async function POST(request: Request, context: { params: Promise<{ ruleId: string }> }) {
  if (!isSameOriginMutation(request)) return NextResponse.json({ error: "Cross-origin mutation rejected." }, { status: 403 });
  const { ruleId } = await context.params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(ruleId)) return NextResponse.json({ error: "Invalid policy id." }, { status: 400 });
  const body = await request.json().catch(() => null);
  if (body?.confirmation !== "ACTIVATE_CREATOR_REWARD_RULE") return NextResponse.json({ error: "Explicit activation confirmation is required." }, { status: 400 });
  return proxyAdminRequest("/live/admin/reward-policy/rules/" + ruleId + "/activate", "POST", body);
}
