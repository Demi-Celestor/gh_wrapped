import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import type { WrappedData } from "@/types/wrapped";
import { SITE, defaultYear } from "@/lib/site";

export const runtime = "edge";

/**
 * Server-rendered battle OG card (1200×630). Pulls both users' cached
 * wrapped JSON (same API the battle page uses), scores it, and renders
 * the verdict — so any /battle/a/vs/b link unfurls the result directly
 * in Discord/WhatsApp/LinkedIn.
 */

const WIDTH = 1200;
const HEIGHT = 630;

async function fetchAvatarDataUrl(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const buf = new Uint8Array(await res.arrayBuffer());
    const type = res.headers.get("content-type") ?? "image/png";
    let bin = "";
    for (let i = 0; i < buf.length; i += 8192) {
      bin += String.fromCharCode(...buf.subarray(i, i + 8192));
    }
    return `data:${type};base64,${btoa(bin)}`;
  } catch {
    return null;
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ user1: string; user2: string }> }
) {
  const { user1, user2 } = await params;
  const yearParam = Number(req.nextUrl.searchParams.get("year"));
  const year =
    Number.isFinite(yearParam) && yearParam >= 2008 && yearParam <= new Date().getUTCFullYear() + 1
      ? yearParam
      : defaultYear();
  const origin = process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin;

  let a: WrappedData | null = null;
  let b: WrappedData | null = null;
  try {
    const [ra, rb] = await Promise.all([
      fetch(`${origin}/api/wrapped/${encodeURIComponent(user1)}?year=${year}&src=og`),
      fetch(`${origin}/api/wrapped/${encodeURIComponent(user2)}?year=${year}&src=og`),
    ]);
    if (ra.ok) a = (await ra.json()) as WrappedData;
    if (rb.ok) b = (await rb.json()) as WrappedData;
  } catch {
    /* fall through to generic card */
  }

  const [avatarA, avatarB] = await Promise.all([
    a ? fetchAvatarDataUrl(a.avatarUrl) : null,
    b ? fetchAvatarDataUrl(b.avatarUrl) : null,
  ]);

  const response = new ImageResponse(
    a && b ? battleCard(a, b, avatarA, avatarB) : genericCard(user1, user2),
    { width: WIDTH, height: HEIGHT }
  );
  response.headers.set("Cache-Control", "public, s-maxage=86400, stale-while-revalidate=604800");
  return response;
}

/* ---------------------------- the card ---------------------------- */

function battleCard(
  a: WrappedData,
  b: WrappedData,
  avatarA: string | null,
  avatarB: string | null
): React.ReactElement {
  // Score: contributions, streak, peak, active, followers, stars (1pt each).
  const cats: [number, number][] = [
    [a.totalContributions, b.totalContributions],
    [a.longestStreak, b.longestStreak],
    [a.peakDay.count, b.peakDay.count],
    [a.activeDays, b.activeDays],
    [a.followers, b.followers],
    [a.totalStars, b.totalStars],
  ];
  const scoreA = cats.filter(([x, y]) => x > y).length;
  const scoreB = cats.filter(([x, y]) => y > x).length;
  const winner = scoreA !== scoreB ? (scoreA > scoreB ? "a" : "b") : a.totalContributions >= b.totalContributions ? "a" : "b";
  const w = winner === "a" ? a : b;

  // Language compatibility: sum of min share.
  const mapB = new Map(b.languages.map((l) => [l.name, l.pct]));
  const overlap = a.languages.reduce((acc, l) => acc + Math.min(l.pct, mapB.get(l.name) ?? 0), 0);
  const matchPct = Math.min(100, Math.round(overlap));

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 52,
        backgroundColor: "#0d1117",
        backgroundImage:
          "radial-gradient(circle at 15% -10%, #f0883e33, transparent 50%), radial-gradient(circle at 85% 110%, #a371f733, transparent 50%)",
        fontFamily: "Noto Sans, sans-serif",
        color: "#e6edf3",
      }}
    >
      {/* header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 28 }}>
        <Fighter data={a} avatar={avatarA} highlight={winner === "a"} />
        <div
          style={{
            display: "flex",
            fontSize: 64,
            fontWeight: 900,
            color: "#e3b341",
            textShadow: "0 0 40px rgba(227,179,65,0.5)",
          }}
        >
          VS
        </div>
        <Fighter data={b} avatar={avatarB} highlight={winner === "b"} alignRight />
      </div>

      {/* score */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 36 }}>
        <span
          style={{
            fontSize: 120,
            fontWeight: 800,
            display: "flex",
            color: winner === "a" ? "#3fb950" : "#8b949e",
          }}
        >
          {scoreA}
        </span>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: 24, color: "#8b949e", display: "flex" }}>final score</span>
          <span style={{ fontSize: 34, fontWeight: 800, color: "#e3b341", display: "flex" }}>
            @{w.username} WINS
          </span>
          <span style={{ fontSize: 22, color: "#8b949e", display: "flex" }}>
            {matchPct}% language-compatible · {a.year}
          </span>
        </div>
        <span
          style={{
            fontSize: 120,
            fontWeight: 800,
            display: "flex",
            color: winner === "b" ? "#3fb950" : "#8b949e",
          }}
        >
          {scoreB}
        </span>
      </div>

      {/* stat rows */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {(
          [
            ["contributions", a.totalContributions.toLocaleString("en-US"), b.totalContributions.toLocaleString("en-US")],
            ["streak", `${a.longestStreak}d`, `${b.longestStreak}d`],
            ["followers", `${a.followers}`, `${b.followers}`],
            ["stars", `${a.totalStars}`, `${b.totalStars}`],
          ] as const
        ).map(([label, va, vb]) => (
          <div
            key={label}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: 26,
              padding: "6px 24px",
              borderRadius: 12,
              backgroundColor: "#161b2288",
              border: "2px solid #21262d",
            }}
          >
            <span style={{ color: "#c9d1d9", display: "flex" }}>{va}</span>
            <span
              style={{
                color: "#8b949e",
                textTransform: "uppercase",
                letterSpacing: 2,
                fontSize: 20,
                display: "flex",
              }}
            >
              {label}
            </span>
            <span style={{ color: "#c9d1d9", display: "flex" }}>{vb}</span>
          </div>
        ))}
      </div>

      {/* footer */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "2px solid #21262d",
          paddingTop: 20,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 28 }}>
          <span style={{ color: "#a371f7", fontWeight: 800, display: "flex" }}>GH</span>
          <span style={{ fontWeight: 700, display: "flex" }}>Wrapped · battle</span>
          <span style={{ color: "#8b949e", display: "flex" }}>by {SITE.author}</span>
        </div>
        <div style={{ fontSize: 26, color: "#8b949e", display: "flex" }}>
          battle your year → {SITE.url.replace(/^https?:\/\//, "")}
        </div>
      </div>
    </div>
  );
}

function Fighter({
  data,
  avatar,
  highlight,
  alignRight = false,
}: {
  data: WrappedData;
  avatar: string | null;
  highlight: boolean;
  alignRight?: boolean;
}): React.ReactElement {
  const size = 120;
  const common = {
    width: size,
    height: size,
    borderRadius: 999,
    border: `4px solid ${highlight ? "#e3b341" : "#30363d"}`,
  };
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 10,
        opacity: highlight ? 1 : 0.75,
      }}
    >
      {avatar ? (
        <img src={avatar} alt={data.name} width={size} height={size} style={common} />
      ) : (
        <div
          style={{
            ...common,
            backgroundColor: "#21262d",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 44,
            fontWeight: 700,
            color: "#8b949e",
          }}
        >
          {(data.name || "?").slice(0, 1).toUpperCase()}
        </div>
      )}
      <span style={{ fontSize: 26, fontWeight: 700, display: "flex" }}>@{data.username}</span>
      <span
        style={{
          fontSize: 22,
          color: highlight ? "#e3b341" : "#8b949e",
          display: "flex",
          textTransform: "uppercase",
        }}
      >
        {highlight ? "winner" : ""}
      </span>
    </div>
  );
}

function genericCard(user1: string, user2: string): React.ReactElement {
  const brand = SITE.url.replace(/^https?:\/\//, "");
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 20,
        backgroundColor: "#0d1117",
        fontFamily: "Noto Sans, sans-serif",
        color: "#e6edf3",
      }}
    >
      <div style={{ fontSize: 64, fontWeight: 800, display: "flex" }}>
        <span style={{ color: "#e3b341" }}>{user1 || "you"}</span>
        <span style={{ margin: "0 18px", color: "#8b949e" }}>vs</span>
        <span style={{ color: "#a371f7" }}>{user2 || "them"}</span>
      </div>
      <div style={{ fontSize: 30, color: "#8b949e", display: "flex" }}>
        the battle hasn&apos;t been scored yet
      </div>
      <div style={{ fontSize: 28, color: "#e3b341", display: "flex" }}>battle → {brand}</div>
    </div>
  );
}
