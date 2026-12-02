"use client";

import type { CSSProperties, ReactNode } from "react";
import type { WrappedData } from "@/types/wrapped";
import { tierFor, type Tier } from "@/lib/tiers";
import { SITE } from "@/lib/site";
import { formatDayShort } from "@/lib/format";

/**
 * Share cards use the same premium, holo-trading-card visual language as the
 * in-story TierCard. The selected layout changes the information hierarchy;
 * the selected format changes the composition so nothing gets cropped.
 */
export type ShareLayoutId = "minimal" | "poster" | "terminal";
export type ShareFormatId = "story" | "post" | "portrait" | "card";

export interface ShareFormat {
  id: ShareFormatId;
  label: string;
  hint: string;
  width: number;
  height: number;
}

export const SHARE_LAYOUTS: { id: ShareLayoutId; label: string; hint: string }[] = [
  { id: "minimal", label: "Minimal", hint: "big number, clean" },
  { id: "poster", label: "Poster", hint: "stats grid — most shared" },
  { id: "terminal", label: "Terminal", hint: "retro ASCII vibes" },
];

export const SHARE_FORMATS: ShareFormat[] = [
  { id: "story", label: "Story", hint: "9:16 · 1080×1920", width: 1080, height: 1920 },
  { id: "post", label: "Post", hint: "1:1 · 1080×1080", width: 1080, height: 1080 },
  { id: "portrait", label: "4:5", hint: "1080×1350 · IG portrait", width: 1080, height: 1350 },
  { id: "card", label: "Card", hint: "3:4 · 1080×1440", width: 1080, height: 1440 },
];

function serialFor(data: WrappedData, tier: Tier) {
  const value =
    (data.username.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0) * 31 +
      data.year * 7 +
      tier.min) %
    99999;
  return `№ ${String(value).padStart(5, "0")}`;
}

function BrandFooter({ data, tier }: { data: WrappedData; tier: Tier }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "nowrap",
        gap: "2cqw",
        borderTop: `1px solid ${tier.accent}66`,
        paddingTop: "2.2cqw",
      }}
    >
      <span
        style={{
          fontFamily: "var(--font-jetbrains), monospace",
          fontSize: "1.9cqw",
          fontWeight: 700,
          letterSpacing: "0.07em",
          color: "rgba(255,255,255,0.68)",
          whiteSpace: "nowrap",
        }}
      >
        {serialFor(data, tier)} · DEVELOPER EDITION
      </span>
      <span
        style={{
          fontFamily: "var(--font-jetbrains), monospace",
          fontSize: "1.9cqw",
          fontWeight: 700,
          letterSpacing: "0.06em",
          color: tier.glow,
          textAlign: "right",
          whiteSpace: "nowrap",
        }}
      >
        CREATED BY {SITE.githubHandle}
      </span>
    </div>
  );
}

function BrandMark({ data, tier }: { data: WrappedData; tier: Tier }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "2cqw" }}>
      <span
        style={{
          fontFamily: "var(--font-jetbrains), monospace",
          fontSize: "2.4cqw",
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: "0.18em",
          color: "rgba(255,255,255,0.78)",
        }}
      >
        {SITE.name} · {data.year}
      </span>
      <span
        style={{
          fontFamily: "var(--font-jetbrains), monospace",
          fontSize: "2cqw",
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: "0.12em",
          color: tier.glow,
          border: `1px solid ${tier.accent}99`,
          background: `${tier.accent}1a`,
          borderRadius: 999,
          padding: "0.9cqw 2.6cqw",
          whiteSpace: "nowrap",
        }}
      >
        {tier.rarity}
      </span>
    </div>
  );
}

function Identity({ data, size = 8 }: { data: WrappedData; size?: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "2.4cqw", minWidth: 0 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={data.avatarUrl}
        alt=""
        crossOrigin="anonymous"
        style={{
          width: `${size}cqw`,
          height: `${size}cqw`,
          flexShrink: 0,
          borderRadius: "50%",
          border: "2px solid rgba(255,255,255,0.3)",
          outline: `2px solid ${data.personality.accent}88`,
          outlineOffset: 2,
          objectFit: "cover",
        }}
      />
      <div style={{ minWidth: 0 }}>
        <div
          style={{
            fontSize: "4.6cqw",
            fontWeight: 700,
            color: "#fff",
            lineHeight: 1.08,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {data.name}
        </div>
        <div
          style={{
            marginTop: "0.7cqw",
            fontFamily: "var(--font-jetbrains), monospace",
            fontSize: "2.6cqw",
            color: "rgba(255,255,255,0.56)",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          @{data.username}
        </div>
      </div>
    </div>
  );
}

function ContributionNumber({
  data,
  tier,
  size = 14,
  fitWidthCqw = 82,
}: {
  data: WrappedData;
  tier: Tier;
  size?: number;
  /** Available width, expressed as a percentage of the containing canvas. */
  fitWidthCqw?: number;
}) {
  const value = data.totalContributions.toLocaleString("en-US");
  // Keep large totals on one line in narrow square-card columns without
  // needlessly shrinking the same value in wider portrait/story layouts.
  const fittedSize = Math.min(size, fitWidthCqw / (Math.max(value.length, 1) * 0.59));

  return (
    <div style={{ width: "100%", minWidth: 0, textAlign: "center" }}>
      <div
        className="ghw-num-glow"
        style={{
          ["--glow" as string]: tier.accent,
          width: "100%",
          fontFamily: "var(--font-space-grotesk), sans-serif",
          fontWeight: 700,
          fontSize: `${Math.max(6.5, fittedSize)}cqw`,
          lineHeight: 1,
          letterSpacing: "-0.045em",
          color: "#fff",
          fontVariantNumeric: "tabular-nums",
          whiteSpace: "nowrap",
          overflow: "visible",
        }}
      >
        {value}
      </div>
      <div
        style={{
          marginTop: "1cqw",
          fontFamily: "var(--font-jetbrains), monospace",
          fontSize: "2.2cqw",
          textTransform: "uppercase",
          letterSpacing: "0.24em",
          color: "rgba(255,255,255,0.68)",
        }}
      >
        contributions
      </div>
    </div>
  );
}

function TierName({ tier, size = 6.6 }: { tier: Tier; size?: number }) {
  return (
    <div
      style={{
        fontFamily: "var(--font-archivo-black), sans-serif",
        fontSize: `${size}cqw`,
        textTransform: "uppercase",
        lineHeight: 0.98,
        letterSpacing: "-0.025em",
        color: tier.glow,
        textShadow: `0 0 24px ${tier.accent}99, 0 2px 0 rgba(0,0,0,0.3)`,
        overflowWrap: "anywhere",
      }}
    >
      {tier.name}
    </div>
  );
}

function Personality({ data, compact = false }: { data: WrappedData; compact?: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: compact ? "flex-start" : "center",
        flexWrap: "wrap",
        gap: "1.2cqw",
      }}
    >
      <span
        style={{
          fontSize: compact ? "3.2cqw" : "3.5cqw",
          fontWeight: 700,
          color: data.personality.accent,
        }}
      >
        {data.personality.title}
      </span>
      {data.personality.badges.map((badge) => (
        <span
          key={badge.id}
          style={{
            fontFamily: "var(--font-jetbrains), monospace",
            fontSize: "1.9cqw",
            color: data.personality.accent,
            border: `1px solid ${data.personality.accent}55`,
            background: `${data.personality.accent}12`,
            borderRadius: 999,
            padding: "0.65cqw 1.8cqw",
          }}
        >
          {badge.label}
        </span>
      ))}
    </div>
  );
}

function Sparkles({ tier }: { tier: Tier }) {
  const count = { Common: 8, Rare: 11, Epic: 14, Legendary: 18 }[tier.rarity] ?? 8;
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 2 }}>
      {Array.from({ length: count }, (_, index) => {
        const a = Math.sin(index * 12.9898 + tier.min) * 43758.5453;
        const b = Math.sin(index * 78.233 + tier.max) * 12543.1234;
        return (
          <span
            key={index}
            style={{
              position: "absolute",
              left: `${(Math.abs(a) % 1) * 100}%`,
              top: `${(Math.abs(b) % 1) * 100}%`,
              width: `${0.22 + (index % 3) * 0.08}%`,
              aspectRatio: "1",
              borderRadius: "50%",
              background: "#fff",
              boxShadow: `0 0 10px ${tier.holo[index % 3]}`,
              opacity: 0.58 + (index % 3) * 0.12,
            }}
          />
        );
      })}
    </div>
  );
}

/** Decorative layers mirror the reveal card: foil, holo, gloss, watermark and double frame. */
function PremiumChrome({ tier }: { tier: Tier }) {
  return (
    <>
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "3cqw",
          background: `conic-gradient(from 210deg, ${tier.holo[0]}, ${tier.holo[1]}, ${tier.holo[2]}, ${tier.holo[0]})`,
          filter: "saturate(1.7) brightness(1.08)",
        }}
      />
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: "0.8%",
          borderRadius: "2.6cqw",
          border: `1px solid ${tier.accent}99`,
          background: `radial-gradient(75% 48% at 12% 0%, ${tier.accent}38, transparent 78%), linear-gradient(155deg, ${tier.gradient[0]} 0%, #111722 48%, ${tier.gradient[1]} 100%)`,
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.2), inset 0 -35px 80px rgba(0,0,0,0.3)`,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: 0.085,
            backgroundImage: "repeating-linear-gradient(45deg, #fff 0 1px, transparent 1px 5px)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: 0.82,
            mixBlendMode: "screen",
            background: `linear-gradient(115deg, transparent 24%, ${tier.holo[0]}44 42%, ${tier.holo[1]}88 50%, ${tier.holo[2]}44 58%, transparent 76%)`,
            backgroundSize: "260% 260%",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, rgba(255,255,255,0.19), transparent 25%, transparent 76%, rgba(255,255,255,0.09))",
          }}
        />
      </div>
      <div
        aria-hidden
        style={{
          position: "absolute",
          zIndex: 1,
          right: "-3%",
          top: "12%",
          width: "58%",
          textAlign: "center",
          fontFamily: "var(--font-archivo-black), sans-serif",
          fontSize: "25cqw",
          lineHeight: 1,
          letterSpacing: "0.08em",
          color: tier.accent,
          opacity: 0.11,
          transform: "rotate(90deg)",
          transformOrigin: "center",
          pointerEvents: "none",
        }}
      >
        {tier.emblem}
      </div>
      <Sparkles tier={tier} />
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: "3.2%",
          zIndex: 3,
          border: `1px solid ${tier.accent}55`,
          borderRadius: "1.8cqw",
          pointerEvents: "none",
        }}
      >
        {([
          { left: "-1px", top: "-1px", borderLeft: `3px solid ${tier.accent}`, borderTop: `3px solid ${tier.accent}` },
          { right: "-1px", top: "-1px", borderRight: `3px solid ${tier.accent}`, borderTop: `3px solid ${tier.accent}` },
          { left: "-1px", bottom: "-1px", borderLeft: `3px solid ${tier.accent}`, borderBottom: `3px solid ${tier.accent}` },
          { right: "-1px", bottom: "-1px", borderRight: `3px solid ${tier.accent}`, borderBottom: `3px solid ${tier.accent}` },
        ] as CSSProperties[]).map((style, index) => (
          <span key={index} style={{ position: "absolute", width: "3.2cqw", height: "3.2cqw", ...style }} />
        ))}
      </div>
    </>
  );
}

/* ───────────────────────── LAYOUT: MINIMAL ───────────────────────── */

function MiniFact({ label, value, tier }: { label: string; value: string; tier: Tier }) {
  return (
    <div
      style={{
        minWidth: 0,
        border: `1px solid ${tier.accent}66`,
        borderRadius: "1.8cqw",
        padding: "2.2cqw 1.4cqw",
        background: "linear-gradient(145deg, rgba(255,255,255,0.09), rgba(0,0,0,0.34))",
        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.1), 0 8px 22px rgba(0,0,0,0.16)`,
        textAlign: "center",
      }}
    >
      <div style={{ color: tier.glow, fontWeight: 800, fontSize: "4.2cqw", lineHeight: 1, whiteSpace: "nowrap" }}>{value}</div>
      <div style={{ marginTop: "1.1cqw", color: "rgba(255,255,255,0.62)", fontFamily: "var(--font-jetbrains), monospace", fontSize: "1.7cqw", textTransform: "uppercase", letterSpacing: "0.1em" }}>{label}</div>
    </div>
  );
}

function MinimalLayout({ data, tier, format }: { data: WrappedData; tier: Tier; format: ShareFormat }) {
  const topLang = data.languages[0];

  if (format.id === "story") {
    return (
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "4.8cqw 5.2cqw 3.6cqw", textAlign: "center" }}>
        <BrandMark data={data} tier={tier} />
        <div style={{ display: "flex", justifyContent: "center", marginTop: "3cqw" }}>
          <Identity data={data} size={10} />
        </div>
        <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: "4.5cqw", padding: "5cqw 0" }}>
          <div style={{ border: `1px solid ${tier.accent}88`, borderRadius: "3cqw", padding: "5cqw 4cqw", background: `linear-gradient(145deg, ${tier.accent}22, rgba(0,0,0,0.34))`, boxShadow: `0 18px 60px ${tier.accent}22, inset 0 1px 0 rgba(255,255,255,0.13)` }}>
            <div style={{ fontFamily: "var(--font-jetbrains), monospace", fontSize: "2.2cqw", color: "rgba(255,255,255,0.65)", letterSpacing: "0.24em" }}>YOUR YEAR IN CODE</div>
            <div style={{ marginTop: "3.5cqw" }}>
              <ContributionNumber data={data} tier={tier} size={25} fitWidthCqw={80} />
            </div>
          </div>
          <TierName tier={tier} size={10.5} />
          <div style={{ color: "rgba(255,255,255,0.68)", fontSize: "3.1cqw", lineHeight: 1.45 }}>{tier.tagline}</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "1.8cqw" }}>
          <MiniFact label="longest streak" value={`${data.longestStreak}d`} tier={tier} />
          <MiniFact label="active days" value={`${data.activeDays}`} tier={tier} />
          <MiniFact label={topLang?.name ?? "top language"} value={topLang ? `${topLang.pct}%` : "—"} tier={tier} />
        </div>
        <div style={{ marginTop: "3cqw" }}>
          <Personality data={data} />
        </div>
        <div style={{ marginTop: "3.4cqw" }}>
          <BrandFooter data={data} tier={tier} />
        </div>
      </div>
    );
  }

  const scale = format.id === "post" ? 0.82 : format.id === "portrait" ? 0.98 : 0.94;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        padding: `${4.2 * scale}cqw ${5.5 * scale}cqw ${3.2 * scale}cqw`,
        textAlign: "center",
      }}
    >
      <BrandMark data={data} tier={tier} />
      <Identity data={data} size={format.id === "post" ? 7.2 : 8.8} />
      <div style={{ width: "100%", border: `1px solid ${tier.accent}66`, borderRadius: "2.4cqw", padding: `${3.6 * scale}cqw 3cqw`, background: `linear-gradient(145deg, ${tier.accent}1b, rgba(0,0,0,0.3))` }}>
        <ContributionNumber data={data} tier={tier} size={format.id === "post" ? 15 : 19 * scale} fitWidthCqw={78} />
      </div>
      <div style={{ padding: `${1.5 * scale}cqw ${4 * scale}cqw`, borderRadius: 999, border: `1px solid ${data.personality.accent}88`, background: `${data.personality.accent}18`, boxShadow: `0 0 24px ${data.personality.accent}22` }}>
        <span style={{ fontWeight: 700, fontSize: `${4.2 * scale}cqw`, color: data.personality.accent }}>{data.personality.title}</span>
      </div>
      <TierName tier={tier} size={5.8 * scale} />
      <div style={{ marginTop: "1cqw", width: "100%" }}>
        <BrandFooter data={data} tier={tier} />
      </div>
    </div>
  );
}

/* ───────────────────────── LAYOUT: POSTER ───────────────────────── */

function StatTile({ value, label, tier, compact = false }: { value: string; label: string; tier: Tier; compact?: boolean }) {
  return (
    <div
      style={{
        minWidth: 0,
        minHeight: compact ? "12cqw" : "10.5cqw",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: "0.8cqw",
        border: `1px solid ${tier.accent}77`,
        borderRadius: "1.6cqw",
        padding: compact ? "1.5cqw 1cqw" : "1.7cqw 1.2cqw",
        background: "linear-gradient(145deg, rgba(255,255,255,0.085), rgba(3,7,14,0.48))",
        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.11), 0 7px 20px rgba(0,0,0,0.2)`,
        textAlign: "center",
      }}
    >
      <div
        style={{
          maxWidth: "100%",
          fontSize: compact ? "3.6cqw" : "4.1cqw",
          fontWeight: 700,
          lineHeight: 1.05,
          color: tier.glow,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {value}
      </div>
      <div
        style={{
          maxWidth: "100%",
          fontFamily: "var(--font-jetbrains), monospace",
          fontSize: compact ? "1.7cqw" : "1.85cqw",
          lineHeight: 1.15,
          textTransform: "uppercase",
          letterSpacing: "0.11em",
          color: "rgba(255,255,255,0.58)",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {label}
      </div>
    </div>
  );
}

function PosterLayout({ data, tier, format }: { data: WrappedData; tier: Tier; format: ShareFormat }) {
  const topLang = data.languages[0];
  const topRepo = data.topRepos[0];
  const stats: { value: string; label: string }[] = [
    { value: `${data.longestStreak}d`, label: "streak" },
    { value: `${data.activeDays}`, label: "active days" },
    { value: topLang ? `${topLang.pct}%` : "—", label: topLang?.name ?? "language" },
    { value: `${data.peakDay.count}`, label: `peak · ${formatDayShort(data.peakDay.date)}` },
    { value: topRepo ? topRepo.name : "—", label: "top repo" },
    { value: `${data.followers}`, label: "followers" },
  ];

  // The 9:16 story canvas gets a tall editorial composition: a strong hero,
  // two-column stat grid and a footer anchored to the safe bottom area.
  if (format.id === "story") {
    return (
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "4.2cqw 4.2cqw 3.2cqw", gap: "2.6cqw" }}>
        <BrandMark data={data} tier={tier} />
        <Identity data={data} size={9.5} />
        <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: "3.2cqw", padding: "3cqw 2cqw" }}>
          <div style={{ width: "100%", textAlign: "center", border: `1px solid ${tier.accent}77`, borderRadius: "3cqw", padding: "4cqw 3cqw", background: `radial-gradient(80% 70% at 50% 0%, ${tier.accent}2e, transparent 85%), linear-gradient(145deg, rgba(255,255,255,0.07), rgba(0,0,0,0.32))`, boxShadow: `0 18px 54px ${tier.accent}20, inset 0 1px 0 rgba(255,255,255,0.14)` }}>
            <div style={{ fontFamily: "var(--font-jetbrains), monospace", fontSize: "2.1cqw", letterSpacing: "0.22em", color: "rgba(255,255,255,0.65)" }}>YEAR IN CODE</div>
            <div style={{ marginTop: "3cqw" }}><ContributionNumber data={data} tier={tier} size={24} fitWidthCqw={82} /></div>
          </div>
          <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "1.5cqw", textAlign: "center" }}>
            <TierName tier={tier} size={10.5} />
            <div style={{ color: "rgba(255,255,255,0.68)", fontSize: "3cqw", lineHeight: 1.4 }}>{tier.tagline}</div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "1.8cqw" }}>
          {stats.map((stat) => <StatTile key={stat.label} value={stat.value} label={stat.label} tier={tier} compact />)}
        </div>
        <Personality data={data} compact />
        <BrandFooter data={data} tier={tier} />
      </div>
    );
  }

  // Square posts get a deliberate two-column composition instead of trying to
  // squeeze a tall poster into a square crop.
  if (format.id === "post") {
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "grid",
          gridTemplateColumns: "0.94fr 1.06fr",
          gap: "3.4cqw",
          padding: "3.5cqw 2.6cqw 8cqw",
          alignItems: "center",
        }}
      >
        <div style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: "3cqw" }}>
          <BrandMark data={data} tier={tier} />
          <Identity data={data} size={10} />
          <TierName tier={tier} size={7.3} />
          <ContributionNumber data={data} tier={tier} size={16} fitWidthCqw={38} />
          <Personality data={data} compact />
        </div>
        <div style={{ minWidth: 0, display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "1.6cqw", alignContent: "center" }}>
          {stats.map((stat) => (
            <StatTile key={stat.label} value={stat.value} label={stat.label} tier={tier} compact />
          ))}
        </div>
        <div style={{ position: "absolute", left: "2.6cqw", right: "2.6cqw", bottom: "1cqw" }}>
          <BrandFooter data={data} tier={tier} />
        </div>
      </div>
    );
  }

  const scale = format.id === "card" ? 0.96 : 0.94;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        padding: `${3.2 * scale}cqw ${3.4 * scale}cqw ${2.8 * scale}cqw`,
        gap: `${2.1 * scale}cqw`,
        justifyContent: "space-between",
      }}
    >
      <BrandMark data={data} tier={tier} />
      <Identity data={data} size={9 * scale} />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "2cqw" }}>
        <TierName tier={tier} size={6.1 * scale} />
        <span style={{ fontFamily: "var(--font-jetbrains), monospace", fontSize: "2cqw", color: "rgba(255,255,255,0.48)", textAlign: "right" }}>
          {tier.tagline}
        </span>
      </div>
      <div style={{ width: "100%", border: `1px solid ${tier.accent}66`, borderRadius: "2cqw", padding: `${2.2 * scale}cqw 2cqw`, background: `linear-gradient(145deg, ${tier.accent}18, rgba(0,0,0,0.28))` }}>
        <ContributionNumber data={data} tier={tier} size={16 * scale} fitWidthCqw={82} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: `${1.4 * scale}cqw` }}>
        {stats.map((stat) => (
          <StatTile key={stat.label} value={stat.value} label={stat.label} tier={tier} />
        ))}
      </div>
      <Personality data={data} />
      <div style={{ marginTop: "auto" }}>
        <BrandFooter data={data} tier={tier} />
      </div>
    </div>
  );
}

/* ───────────────────────── LAYOUT: TERMINAL ───────────────────────── */

function TerminalLayout({ data, tier, format }: { data: WrappedData; tier: Tier; format: ShareFormat }) {
  const topLang = data.languages[0];
  const topRepo = data.topRepos[0];
  const compact = format.id === "post";
  const fontScale = compact ? 0.76 : format.id === "story" ? 1.02 : 0.88;
  const line = (key: string, value: string) => (
    <div key={key} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "2cqw", minWidth: 0 }}>
      <span style={{ color: "rgba(255,255,255,0.48)", flexShrink: 0 }}>{key}</span>
      <span style={{ color: tier.glow, textAlign: "right", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", minWidth: 0 }}>{value}</span>
    </div>
  );
  const bar = (pct: number) => {
    const width = 18;
    const filled = Math.round((pct / 100) * width);
    return "█".repeat(filled) + "░".repeat(width - filled);
  };

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", padding: "2.5cqw 2.8cqw 2cqw", gap: "2cqw" }}>
      <div
        style={{
          minHeight: 0,
          flex: 1,
          border: `1px solid ${tier.accent}77`,
          borderRadius: "1.8cqw",
          background: "linear-gradient(145deg, rgba(5,8,12,0.84), rgba(5,8,12,0.58))",
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.08), 0 0 36px ${tier.accent}18`,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "1.3cqw", padding: "1.7cqw 2.3cqw", borderBottom: `1px solid ${tier.accent}44`, background: "rgba(255,255,255,0.035)" }}>
          {(["#ff5f57", "#febc2e", "#28c840"] as const).map((color) => <span key={color} style={{ width: "1.45cqw", height: "1.45cqw", borderRadius: "50%", background: color }} />)}
          <span style={{ marginLeft: "1cqw", fontFamily: "var(--font-jetbrains), monospace", fontSize: `${2.05 * fontScale}cqw`, color: "rgba(255,255,255,0.55)" }}>
            {data.username}@github:~/wrapped/{data.year}
          </span>
        </div>
        <div style={{ flex: 1, minHeight: 0, padding: "2.6cqw 3cqw", fontFamily: "var(--font-jetbrains), monospace", fontSize: `${2.25 * fontScale}cqw`, lineHeight: compact ? 1.45 : 1.58, display: "flex", flexDirection: "column", gap: "0.45cqw" }}>
          <div style={{ color: "rgba(255,255,255,0.45)" }}>$ ghwrapped --user {data.username} --year {data.year}</div>
          <div style={{ color: "#3fb950" }}>✓ analyzed {data.totalContributions.toLocaleString("en-US")} contributions</div>
          <div style={{ marginTop: "1.2cqw" }}>
            {line("commits", data.breakdown.commits.toLocaleString("en-US"))}
            {line("pull requests", data.breakdown.prs.toLocaleString("en-US"))}
            {line("reviews", data.breakdown.reviews.toLocaleString("en-US"))}
            {line("issues", data.breakdown.issues.toLocaleString("en-US"))}
            {line("longest streak", `${data.longestStreak} days`)}
            {line("ghost mode", `${data.longestGap} days`)}
            {line("active days", `${data.activeDays}/365`)}
            {topLang && line("top language", `${topLang.name} ${bar(topLang.pct)}`)}
            {topRepo && line("top repo", topRepo.name)}
            {line("personality", data.personality.title)}
          </div>
          <div style={{ marginTop: "auto", paddingTop: "1.4cqw" }}>
            <div style={{ color: "rgba(255,255,255,0.43)" }}>$ tier --reveal</div>
            <TierName tier={tier} size={compact ? 6.8 : 8.1} />
            <div style={{ marginTop: "0.6cqw", color: "rgba(255,255,255,0.48)" }}>[{tier.rarity}] {tier.tagline}</div>
          </div>
        </div>
      </div>
      <BrandFooter data={data} tier={tier} />
    </div>
  );
}

/* ───────────────────────── the frame ───────────────────────── */

export function ShareFrame({
  data,
  format,
  layout = "poster",
  children,
  innerRef,
  className = "",
}: {
  data: WrappedData;
  format: ShareFormat;
  layout?: ShareLayoutId;
  children?: ReactNode;
  innerRef?: (el: HTMLDivElement | null) => void;
  className?: string;
}) {
  const tier = tierFor(data.totalContributions);

  return (
    <div
      ref={innerRef}
      className={`relative overflow-hidden bg-ink ${className}`}
      style={{
        width: format.width,
        height: format.height,
        containerType: "inline-size",
        fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
        background: `radial-gradient(85% 46% at 50% 0%, ${tier.accent}2a, transparent 78%), linear-gradient(155deg, ${tier.gradient[0]} 0%, #101722 48%, #080b11 100%)`,
        boxShadow: `inset 0 0 0 2px ${tier.accent}35, inset 0 0 70px rgba(0,0,0,0.26)`,
      }}
    >
      <PremiumChrome tier={tier} />
      <div
        style={{
          position: "absolute",
          inset: "5.1%",
          zIndex: 5,
          containerType: "inline-size",
        }}
      >
        {layout === "minimal" && <MinimalLayout data={data} tier={tier} format={format} />}
        {layout === "poster" && <PosterLayout data={data} tier={tier} format={format} />}
        {layout === "terminal" && <TerminalLayout data={data} tier={tier} format={format} />}
        {children}
      </div>
    </div>
  );
}
