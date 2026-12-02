import { NextResponse } from "next/server";

/** GET /api/auth/signout — clear the short-lived token cookie. */
export const dynamic = "force-dynamic";

export async function GET() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set("ghw_gh_token", "", { path: "/", maxAge: 0 });
  res.cookies.set("ghw_oauth_state", "", { path: "/", maxAge: 0 });
  return res;
}
