/**
 * GitHub GraphQL client — the ONE query that powers everything
 */

export interface RawLanguage {
  name: string;
  color: string | null;
}

export interface RawUser {
  login: string;
  name: string | null;
  avatarUrl: string;
  createdAt: string;
  followers: { totalCount: number };
  contributionsCollection: {
    totalCommitContributions: number;
    totalPullRequestContributions: number;
    totalPullRequestReviewContributions: number;
    totalIssueContributions: number;
    totalRepositoryContributions: number;
    contributionCalendar: {
      totalContributions: number;
      weeks: {
        contributionDays: { date: string; count: number }[];
      }[];
    };
    commitContributionsByRepository: {
      contributions: { totalCount: number };
      repository: {
        nameWithOwner: string;
        stargazerCount: number;
        primaryLanguage: RawLanguage | null;
        owner: { avatarUrl: string };
      };
    }[];
  };
      repositories: {
    nodes: {
      stargazerCount: number;
      languages: {
        edges: { size: number; node: RawLanguage }[];
      } | null;
    }[] | null;
  } | null;
}

export type GithubErrorKind =
  | "not_found"
  | "rate_limited"
  | "token_missing"
  | "token_invalid"
  | "invalid_username"
  | "network"
  | "unknown";

export class GithubError extends Error {
  kind: GithubErrorKind;
  status: number; // HTTP status our API route should return
  suggestions?: string[]; // "did you mean…?" usernames (not_found only)

  constructor(
    kind: GithubErrorKind,
    message: string,
    status = 500,
    suggestions?: string[]
  ) {
    super(message);
    this.name = "GithubError";
    this.kind = kind;
    this.status = status;
    this.suggestions = suggestions;
  }
}

/** The single query, verbatim from the spec. */
export const WRAPPED_QUERY = /* GraphQL */ `
  query ($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      login
      name
      avatarUrl(size: 300)
      createdAt
      followers {
        totalCount
      }
      contributionsCollection(from: $from, to: $to) {
        totalCommitContributions
        totalPullRequestContributions
        totalPullRequestReviewContributions
        totalIssueContributions
        totalRepositoryContributions
contributionCalendar {
  totalContributions
  weeks {
    contributionDays {
      date
      count: contributionCount
    }
  }
}
        commitContributionsByRepository(maxRepositories: 10) {
          contributions {
            totalCount
          }
          repository {
            nameWithOwner
            stargazerCount
            primaryLanguage {
              name
              color
            }
            owner {
              avatarUrl
            }
          }
        }
      }
      repositories(
        first: 100
        ownerAffiliations: OWNER
        isFork: false
        orderBy: { field: PUSHED_AT, direction: DESC }
      ) {
        nodes {
          stargazerCount
          languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
            edges {
              size
              node {
                name
                color
              }
            }
          }
        }
      }
    }
  }
`;

const GRAPHQL_ENDPOINT = "https://api.github.com/graphql";

/** GitHub username rules: alphanumeric + single hyphens, 1–39 chars. */
export function isValidUsername(u: string): boolean {
  return /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/.test(u);
}

function yearRange(year: number): { from: string; to: string } {
  return {
    from: `${year}-01-01T00:00:00Z`,
    to: `${year}-12-31T23:59:59Z`,
  };
}

/**
 * Run the wrapped query for one user + year. When `userToken` is present
 * (OAuth sign-in: the visitor's OWN token), it's used instead of the server
 * token — the calendar then includes private contributions, and the result
 * must never hit shared caches.
 */
export async function fetchWrappedRaw(
  login: string,
  year: number,
  userToken?: string
): Promise<RawUser> {
  const token = userToken ?? process.env.GITHUB_TOKEN;
  if (!token) {
    throw new GithubError(
      "token_missing",
      "This instance has no GITHUB_TOKEN yet — add one to .env to fetch real data.",
      503
    );
  }

  let res: Response;
  try {
    res = await fetch(GRAPHQL_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "gh-wrapped",
      },
      body: JSON.stringify({
        query: WRAPPED_QUERY,
        variables: { login, ...yearRange(year) },
      }),
      cache: "no-store", // we own caching (Upstash + memory), not the fetch cache
    });
  } catch {
    throw new GithubError("network", "Could not reach GitHub. Try again in a moment.", 502);
  }

  if (res.status === 401 || res.status === 403 || res.status === 429) {
    // Rate limits and rejected tokens both surface as 403 here.
    const body = (await res.json().catch(() => ({}))) as { message?: string };
    const msg = body.message ?? "";
    if (msg.toLowerCase().includes("rate limit") || res.status === 429) {
      throw new GithubError(
        "rate_limited",
        "GitHub is rate-limiting us right now. Give it a minute and try again.",
        503
      );
    }
    if (res.status === 401) {
      throw new GithubError(
        "token_invalid",
        "GITHUB_TOKEN was rejected. Check that the token is valid.",
        500
      );
    }
    // Secondary rate limit (abuse detection) also returns 403.
    throw new GithubError(
      "rate_limited",
      "GitHub is asking us to slow down. Try again in a minute.",
      503
    );
  }

  if (!res.ok) {
    throw new GithubError("unknown", `GitHub returned ${res.status}. Try again shortly.`, 502);
  }

  const json = (await res.json()) as {
    data?: { user?: RawUser | null };
    errors?: { type?: string; message?: string }[];
  };

  // GraphQL errors come back with HTTP 200 — check them first.
  for (const err of json.errors ?? []) {
    const type = err.type ?? "";
    const message = err.message ?? "";
    if (
      type === "NOT_FOUND" ||
      /could not resolve to a user/i.test(message)
    ) {
      throw new GithubError(
        "not_found",
        `GitHub has no user “${login}”. Typos happen to the best of us.`,
        404
      );
    }
    if (/rate limit/i.test(message)) {
      throw new GithubError(
        "rate_limited",
        "GitHub is rate-limiting us right now. Give it a minute and try again.",
        503
      );
    }
    throw new GithubError("unknown", message || "GitHub returned an error.", 502);
  }

  if (!json.data?.user) {
    throw new GithubError(
      "not_found",
      `GitHub has no user “${login}”. Typos happen to the best of us.`,
      404
    );
  }

  return json.data.user;
}

/**
 * "Did you mean…?" suggestions for a typo'd username, via the REST search API.
 * Best effort: any failure returns [] (suggestions are a bonus, not a promise).
 */
export async function searchUsernameSuggestions(q: string): Promise<string[]> {
  try {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "User-Agent": "gh-wrapped",
    };
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }
    const res = await fetch(
      `https://api.github.com/search/users?q=${encodeURIComponent(q)}+in:login&per_page=3`,
      { headers, cache: "no-store" }
    );
    if (!res.ok) return [];
    const json = (await res.json()) as { items?: { login: string }[] };
    return (json.items ?? []).map((i) => i.login).slice(0, 3);
  } catch {
    return [];
  }
}
