import { NextRequest, NextResponse } from "next/server";
import { verifyState, oauthEnabled } from "@/lib/oauth";

/**
 * GET /api/auth/github/callback — step 2 of the OAuth flow.
 *
 * Verifies state, exchanges the code for a user token, and immediately
 * stores it in a SHORT-LIVED httpOnly cookie (ghw_gh_token, 1 hour).
 * No long-term token storage: the token lives only for the current
 * session and is cleared on /api/auth/signout or expiry. The wrapped API
 * reads this cookie (when present) to query contributionsCollection with
 * the user's OWN token — unlocking private contribution counts.
 */
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!oauthEnabled()) {
    return NextResponse.redirect(new URL("/auth?error=not_configured", req.nextUrl.origin));
  }
  const clientSecret = process.env.GITHUB_OAUTH_CLIENT_SECRET!;

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const expected = req.cookies.get("ghw_oauth_state")?.value;

  // state must match the cookie AND carry a valid, unexpired signature
  if (!code || !state || !expected || state !== expected) {
    return NextResponse.redirect(new URL("/auth?error=state_mismatch", req.nextUrl.origin));
  }
  if (!(await verifyState(state, clientSecret))) {
    return NextResponse.redirect(new URL("/auth?error=state_mismatch", req.nextUrl.origin));
  }

  try {
    // Exchange code → access token (GitHub OAuth app flow).
    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "User-Agent": "gh-wrapped",
      },
      body: JSON.stringify({
        client_id: process.env.GITHUB_OAUTH_CLIENT_ID,
        client_secret: clientSecret,
        code,
        redirect_uri: `${process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin}/api/auth/github/callback`,
      }),
      cache: "no-store",
    });
    const tokenBody = (await tokenRes.json()) as { access_token?: string; error?: string };
    if (!tokenBody.access_token) {
      return NextResponse.redirect(new URL("/auth?error=exchange_failed", req.nextUrl.origin));
    }

    const res = NextResponse.redirect(new URL("/auth?success=1", req.nextUrl.origin));
    res.cookies.set("ghw_gh_token", tokenBody.access_token, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60, // 1 hour — short-lived by design
    });
    // Clear the one-time state cookie.
    res.cookies.set("ghw_oauth_state", "", { path: "/", maxAge: 0 });
    return res;
  } catch {
    return NextResponse.redirect(new URL("/auth?error=network", req.nextUrl.origin));
  }
}
