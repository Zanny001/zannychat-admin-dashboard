import { NextResponse, type NextRequest } from "next/server";
// Authentication is enforced in server components and server route handlers.
// This proxy deliberately does not initialize or refresh Supabase Auth sessions.
export function proxy(_request: NextRequest) { return NextResponse.next(); }
export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"] };
