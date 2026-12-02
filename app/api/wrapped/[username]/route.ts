import { NextRequest, NextResponse } from "next/server";
import {
  GithubError,
  isValidUsername,
  searchUsernameSuggestions,
} from "@/lib/github";
import { getWrapped, isDemo } from "@/lib/wrappedService";
import { incrCounter } from "@/lib/cache";
import { defaultYear } from "@/lib/site";

export const dynamic = "force-dynamic";

const MIN_YEAR = 2008; // GitHub launched in 2008 — nothing before that exists
const MAX_YEARS_AHEAD = 1; // allow peeking at next year's (empty) story

function parseYear(param: string | null): number {
  const fallback = defaultYear();
  if (!param) return fallback;
  const n = Number.parseInt(param, 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(
    new Date().getUTCFullYear() + MAX_YEARS_AHEAD,
    Math.max(MIN_YEAR, n)
  );
}

/**
 * Extract the login from a GitHub OAuth user token (gho_…) JWT-style
 * middle segment. Falls back to "" when the token isn't a user token —
 * the cookie only ever holds OAuth user tokens, so this is a safe check.
 */
function parseLoginFromToken(token: string): string {
  try {
    const part = token.split(".")[1];
    if (!part) return "";
    const json = JSON.parse(Buffer.from(part, "base64url").toString("utf8"));
    return (json?.login ?? "").toLowerCase();
  } catch {
    return "";
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;
  const year = parseYear(req.nextUrl.searchParams.get("year"));

  if (!isValidUsername(username)) {
    return NextResponse.json(
      {
        error: "invalid_username",
        message: `“${username}” doesn't look like a GitHub username.`,
      },
      { status: 400 }
    );
  }

  // The OG route fetches through here too; unfurls shouldn't count as views.
  const isOgFetch = req.nextUrl.searchParams.get("src") === "og";

  // OAuth unlock: if the visitor has a short-lived token cookie AND they're
  // requesting their OWN wrapped, use their token so the calendar includes
  // private contributions. Anonymous users ride the server token as before.
  const userToken = req.cookies.get("ghw_gh_token")?.value;
  const isSelf = userToken && username.toLowerCase() === parseLoginFromToken(userToken);

  try {
    const data = await getWrapped(username, year, {
      userToken: isSelf ? userToken : undefined,
    });
    if (isSelf) data.includesPrivate = true;
    if (!isOgFetch && !isDemo(username)) {
      await incrCounter(`views:${username.toLowerCase()}`); // per-user view counter
    }
    return NextResponse.json(data, {
      headers: isSelf
        ? { "Cache-Control": "private, no-store" } // private data never hits shared cache
        : {
            "Cache-Control":
              "public, s-maxage=86400, stale-while-revalidate=604800",
          },
    });
  } catch (err) {
    if (err instanceof GithubError) {
      if (err.kind === "not_found") {
        // Friendly "did you mean?" payload — the landing form renders these
        // as suggestion chips, the story error screen does too.
        const suggestions = isOgFetch ? [] : await searchUsernameSuggestions(username);
        return NextResponse.json(
          {
            error: "not_found",
            message: `GitHub has no user “${username}”. Typos happen to the best of us.`,
            suggestions,
          },
          { status: 404 }
        );
      }
      return NextResponse.json(
        { error: err.kind, message: err.message },
        { status: err.status }
      );
    }
    return NextResponse.json(
      { error: "unknown", message: "Something went sideways. Try again." },
      { status: 500 }
    );
  }
}
