import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isSameOriginMutation } from "@/lib/backend/proxy";
export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) return NextResponse.json({ error: "Cross-origin sign-out rejected." }, { status: 403 });
  const store = await cookies();
  store.set("zannychat_admin_session", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
  return NextResponse.json({ signedOut: true }, { headers: { "Cache-Control": "no-store" } });
}
