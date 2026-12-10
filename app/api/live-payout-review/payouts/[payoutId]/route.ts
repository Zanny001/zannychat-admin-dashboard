import { NextResponse } from "next/server";
import { isSameOriginMutation, proxyAdminRequest } from "@/lib/backend/proxy";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: Request, context: { params: Promise<{ payoutId: string }> }) {
  if (!isSameOriginMutation(request)) return NextResponse.json({ error: "Cross-origin mutation rejected." }, { status: 403 });
  const { payoutId } = await context.params;
  if (!UUID.test(payoutId)) return NextResponse.json({ error: "Invalid payout id." }, { status: 400 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)
      || !["approve", "reject"].includes(body.decision)
      || typeof body.reason !== "string" || body.reason.trim().length < 10 || body.reason.trim().length > 500) {
    return NextResponse.json({ error: "Provide a valid payout decision and audit reason." }, { status: 400 });
  }
  return proxyAdminRequest("/live/admin/payout-review/payouts/" + payoutId + "/decision", "POST", {
    decision: body.decision,
    reason: body.reason.trim(),
  });
}
