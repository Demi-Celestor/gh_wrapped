import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import type { WrappedData } from "@/types/wrapped";
import { SITE, defaultYear } from "@/lib/site";
import { tierFor } from "@/lib/tiers";

export const runtime = "edge";

/**
 * Server-rendered OG share card (1200×630). Every stat pulls from the same
 * cached JSON the story uses (via the API route), so any /wrapped/{user}
 * link unfurls a personalized card in WhatsApp/Discord/LinkedIn.
 *
 * Satori notes: flexbox only, inline styles, images must be embedded as
 * data URLs (satori does not fetch remote srcs).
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
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;
  const yearParam = Number(req.nextUrl.searchParams.get("year"));
  const year = Number.isFinite(yearParam) && yearParam >= 2008 && yearParam <= new Date().getUTCFullYear() + 1
    ? yearParam
    : defaultYear();
  const origin = process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin;

  let data: WrappedData | null = null;
  try {
    const res = await fetch(
      `${origin}/api/wrapped/${encodeURIComponent(username)}?year=${year}&src=og`
    );
    if (res.ok) data = (await res.json()) as WrappedData;
  } catch {
    data = null;
  }

  // Avatars must be embedded as data URLs for satori; a failure falls back
  // to the initial-letter block, so the card always renders.
  const avatarDataUrl = data ? await fetchAvatarDataUrl(data.avatarUrl) : null;

  const response = new ImageResponse(
    data ? userCard(data, avatarDataUrl) : genericCard(username),
    { width: WIDTH, height: HEIGHT }
  );
  response.headers.set(
    "Cache-Control",
    "public, s-maxage=86400, stale-while-revalidate=604800"
  );
  return response;
}

/* ---------------------------- the card ---------------------------- */

function userCard(d: WrappedData, avatarDataUrl: string | null): React.ReactElement {
  const accent = d.personality.accent;
  const tier = tierFor(d.totalContributions);
  const topLang = d.languages[0];
  const topRepo = d.topRepos[0];
  const brand = SITE.url.replace(/^https?:\/\//, "");

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 56,
        backgroundColor: "#0d1117",
        backgroundImage: `radial-gradient(circle at 85% -10%, ${tier.accent}38, transparent 55%), radial-gradient(circle at -10% 110%, #a371f724, transparent 50%)`,
        fontFamily: "Noto Sans, sans-serif",
        color: "#e6edf3",
      }}
    >
      {/* header: avatar + name + TIER badge */}
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <Avatar dataUrl={avatarDataUrl} name={d.name} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.1 }}>{d.name}</div>
          <div style={{ fontSize: 26, color: "#8b949e", marginTop: 6, display: "flex" }}>
            {`@${d.username}`}
          </div>
        </div>
        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: 10,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontSize: 34,
              fontWeight: 800,
              color: tier.glow,
              textTransform: "uppercase",
              letterSpacing: 1,
              border: `3px solid ${tier.accent}aa`,
              borderRadius: 18,
              padding: "12px 28px",
              backgroundColor: `${tier.accent}1f`,
            }}
          >
            {tier.name}
          </div>
          <div style={{ fontSize: 22, color: tier.accent, display: "flex" }}>
            {tier.rarity} · {d.year}
          </div>
        </div>
      </div>

      {/* the big number */}
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            fontSize: 132,
            fontWeight: 800,
            lineHeight: 1,
            letterSpacing: "-2px",
            color: "#f0f6fc",
            display: "flex",
          }}
        >
          {d.totalContributions.toLocaleString("en-US")}
        </div>
        <div
          style={{
            fontSize: 30,
            color: "#8b949e",
            marginTop: 6,
            textTransform: "uppercase",
            letterSpacing: 4,
            display: "flex",
          }}
        >
          contributions · {d.year}
        </div>
      </div>

      {/* POSTER stats grid: streak, active, top lang, peak, followers, stars */}
      <div style={{ display: "flex", gap: 16 }}>
        <PosterStat value={`${d.longestStreak}d`} label="streak" accent={tier.glow} />
        <PosterStat value={`${d.activeDays}`} label="active days" accent={tier.glow} />
        {topLang && (
          <PosterStat value={`${topLang.pct}%`} label={topLang.name} accent={topLang.color} />
        )}
        <PosterStat value={`${d.peakDay.count}`} label="peak day" accent={tier.glow} />
        <PosterStat value={`${d.followers}`} label="followers" accent={tier.glow} />
        <PosterStat value={`${d.totalStars}`} label="stars" accent="#e3b341" />
      </div>

      {/* personality + #1 repo pills */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
        <Pill color={accent} bold>
          {d.personality.title}
        </Pill>
        {topRepo && (
          <Pill>
            {topRepo.owner}/{topRepo.name}
          </Pill>
        )}
      </div>

      {/* branding footer */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "2px solid #21262d",
          paddingTop: 24,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 30, fontWeight: 800, color: "#a371f7", display: "flex" }}>
            GH
          </span>
          <span style={{ fontSize: 30, fontWeight: 700, display: "flex" }}>Wrapped</span>
          <span style={{ fontSize: 24, color: "#8b949e", display: "flex" }}>
            by {SITE.author}
          </span>
        </div>
        <div style={{ fontSize: 26, color: "#8b949e", display: "flex" }}>
          get yours → {brand}
        </div>
      </div>
    </div>
  );
}

function genericCard(username: string): React.ReactElement {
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
      <div style={{ fontSize: 72, fontWeight: 800, display: "flex" }}>
        <span style={{ color: "#a371f7" }}>GH</span>Wrapped
      </div>
      <div style={{ fontSize: 32, color: "#8b949e", display: "flex" }}>
        {username ? `nothing wrapped for @${username} yet` : "your GitHub year, unwrapped"}
      </div>
      <div style={{ fontSize: 28, color: "#a371f7", display: "flex" }}>
        get yours → {brand}
      </div>
    </div>
  );
}

/* ---------------------------- helpers ---------------------------- */

function Avatar({ dataUrl, name }: { dataUrl: string | null; name: string }) {
  if (dataUrl) {
    return (
      // satori: use the base64 data URL directly
      <img
        src={dataUrl}
        alt={name}
        width={110}
        height={110}
        style={{
          width: 110,
          height: 110,
          borderRadius: 999,
          border: "3px solid #30363d",
        }}
      />
    );
  }
  return (
    <div
      style={{
        width: 110,
        height: 110,
        borderRadius: 999,
        backgroundColor: "#21262d",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 44,
        fontWeight: 700,
        color: "#8b949e",
        border: "3px solid #30363d",
      }}
    >
      {(name || "?").slice(0, 1).toUpperCase()}
    </div>
  );
}

function Pill({
  children,
  color,
  bold,
}: {
  children: React.ReactNode;
  color?: string;
  bold?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        fontSize: 26,
        fontWeight: bold ? 700 : 500,
        color: color ?? "#c9d1d9",
        border: `2px solid ${color ? `${color}99` : "#30363d"}`,
        borderRadius: 999,
        padding: "10px 26px",
        backgroundColor: color ? `${color}14` : "#161b22",
      }}
    >
      {children}
    </div>
  );
}


/** POSTER-layout stat cell (mirrors ShareFrame PosterLayout's grid). */
function PosterStat({
  value,
  label,
  accent,
}: {
  value: string;
  label: string;
  accent: string;
}): React.ReactElement {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 4,
        border: "2px solid #30363d",
        borderRadius: 14,
        padding: "14px 8px",
        backgroundColor: "#161b2288",
      }}
    >
      <div style={{ fontSize: 34, fontWeight: 800, color: accent, display: "flex" }}>
        {value}
      </div>
      <div
        style={{
          fontSize: 18,
          color: "#8b949e",
          textTransform: "uppercase",
          letterSpacing: 2,
          display: "flex",
        }}
      >
        {label}
      </div>
    </div>
  );
}
