/**
 * GET /api/auth/github — step 1 of the OAuth flow: redirect the user to
 * GitHub's authorize page with our client id + a signed `state`.
 *
 * The whole OAuth feature activates ONLY when these env vars exist:
 *   GITHUB_OAUTH_CLIENT_ID, GITHUB_OAUTH_CLIENT_SECRET
 * Without them this route returns 503 + a friendly message, and the app
 * runs perfectly in anonymous mode (footer keeps "private contributions
 * not included").
 */
import { NextRequest, NextResponse } from "next/server";
import { signState, oauthEnabled } from "@/lib/oauth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!oauthEnabled()) {
    return NextResponse.json(
      {
        error: "oauth_not_configured",
        message:
          "Sign-in isn't configured on this instance. The site works anonymously with public data.",
      },
      { status: 503 }
    );
  }

  const origin = process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin;

  // Tamper-proof state: signed with the client secret (no server session
  // storage needed), valid for 10 minutes.
  const state = await signState(process.env.GITHUB_OAUTH_CLIENT_SECRET!);
  const authorize = new URL("https://github.com/login/oauth/authorize");
  authorize.searchParams.set("client_id", process.env.GITHUB_OAUTH_CLIENT_ID!);
  authorize.searchParams.set("redirect_uri", `${origin}/api/auth/github/callback`);
  // Public user data only (read:user). Least privilege: no repo scope.
  authorize.searchParams.set("scope", "read:user");
  authorize.searchParams.set("state", state);

  const res = NextResponse.redirect(authorize.toString());
  res.cookies.set("ghw_oauth_state", state, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  return res;
}
