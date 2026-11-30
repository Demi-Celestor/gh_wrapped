"use client";

import type { ReactNode } from "react";
import type { WrappedData } from "@/types/wrapped";
import { tierFor } from "@/lib/tiers";
import { SITE } from "@/lib/site";

/**
 * Export canvases use exact platform dimensions. Each format has its own
 * composition so the 3:4 collectible card is always fully visible:
 *
 *   story  9:16  1080×1920 — vertical poster / story
 *   post   1:1   1080×1080 — square split layout with card + stats
 *   card   3:4   1080×1440 — standalone collectible card
 */
export type ShareFormatId = "story" | "post" | "card";

export interface ShareFormat {
  id: ShareFormatId;
  label: string;
  hint: string;
  width: number;
  height: number;
}

export const SHARE_FORMATS: ShareFormat[] = [
  { id: "story", label: "Story", hint: "9:16 · IG / FB / WhatsApp", width: 1080, height: 1920 },
  { id: "post", label: "Post", hint: "1:1 · feed / X", width: 1080, height: 1080 },
  { id: "card", label: "Card", hint: "3:4 · trading card", width: 1080, height: 1440 },
];

export function ShareFrame({
  data,
  format,
  children,
  innerRef,
  className = "",
}: {
  data: WrappedData;
  format: ShareFormat;
  children?: ReactNode;
  innerRef?: (el: HTMLDivElement | null) => void;
  className?: string;
}) {
  const tier = tierFor(data.totalContributions);
  const topLang = data.languages[0];

  const baseStyle = {
    width: format.width,
    height: format.height,
    containerType: "inline-size" as const,
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
    background: `
      radial-gradient(120% 80% at 50% -10%, ${tier.gradient[0]} 0%, transparent 60%),
      radial-gradient(100% 60% at 50% 110%, ${tier.accent}26 0%, transparent 60%),
      #0d1117
    `,
  };

  const backdrop = (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {Array.from({ length: 18 }).map((_, i) => {
        const a = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
        const b = Math.abs(Math.sin(i * 78.233 + 7) * 12543.1234) % 1;
        return (
          <span
            key={i}
            className="absolute rounded-full"
            style={{
              left: `${a * 100}%`,
              top: `${b * 100}%`,
              width: 2 + (i % 3),
              height: 2 + (i % 3),
              opacity: 0.25,
              backgroundColor: tier.holo[i % 3],
            }}
          />
        );
      })}
    </div>
  );

  // Card format is the collectible itself: don't surround it with another
  // headline and stat row that would force the 3:4 card to be cropped.
  if (format.id === "card") {
    return (
      <div
        ref={innerRef}
        className={`relative overflow-hidden bg-ink ${className}`}
        style={baseStyle}
      >
        {backdrop}
        <div
          className="relative flex h-full w-full items-center justify-center"
          style={{ padding: "7cqw" }}
        >
          {children}
        </div>
      </div>
    );
  }

  // Square feed posts use a horizontal composition. The card keeps its
  // native 3:4 ratio on the left; identity and supporting stats sit beside it.
  if (format.id === "post") {
    return (
      <div
        ref={innerRef}
        className={`relative overflow-hidden bg-ink ${className}`}
        style={baseStyle}
      >
        {backdrop}
        <div
          className="relative flex h-full w-full flex-col"
          style={{ padding: "5.5cqw" }}
        >
          <div className="flex w-full items-center justify-between gap-4 border-b border-white/15 pb-[3.5cqw]">
            <span
              style={{
                fontFamily: "var(--font-jetbrains), monospace",
                fontSize: "2.6cqw",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.2em",
                color: "rgba(255,255,255,0.75)",
              }}
            >
              {SITE.name} · {data.year}
            </span>
            <span
              style={{
                fontFamily: "var(--font-jetbrains), monospace",
                fontSize: "2.2cqw",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.12em",
                color: tier.glow,
                border: `2px solid ${tier.accent}88`,
                backgroundColor: `${tier.accent}1a`,
                borderRadius: 999,
                padding: "1cqw 3cqw",
                whiteSpace: "nowrap",
              }}
            >
              {tier.rarity}
            </span>
          </div>

          <div className="flex min-h-0 flex-1 items-center gap-[4cqw] py-[3cqw]">
            <div className="flex shrink-0 items-center justify-center" style={{ width: "42cqw" }}>
              {children}
            </div>

            <div className="flex min-w-0 flex-1 flex-col justify-center">
              <div
                className="font-display font-bold leading-[1.02] text-white"
                style={{
                  fontSize: "5.2cqw",
                  overflowWrap: "anywhere",
                }}
              >
                {data.name}
              </div>
              <div
                className="mt-[1.5cqw] break-all"
                style={{
                  fontFamily: "var(--font-jetbrains), monospace",
                  fontSize: "2.5cqw",
                  color: "rgba(255,255,255,0.55)",
                }}
              >
                @{data.username}
              </div>

              <div
                className="mt-[5cqw] font-slam uppercase leading-[0.98]"
                style={{
                  fontSize: "6.2cqw",
                  color: tier.glow,
                  textShadow: `0 0 30px ${tier.accent}99`,
                  overflowWrap: "anywhere",
                }}
              >
                {tier.name}
              </div>
              <p
                className="mt-[2.5cqw]"
                style={{
                  fontFamily: "var(--font-jetbrains), monospace",
                  fontSize: "2.15cqw",
                  lineHeight: 1.55,
                  color: "rgba(255,255,255,0.62)",
                }}
              >
                {data.personality.description}
              </p>

              <div className="mt-[5cqw] grid grid-cols-2 gap-[2cqw]">
                <MiniStat value={data.totalContributions.toLocaleString("en-US")} label="contributions" glow={tier.glow} />
                <MiniStat value={`${data.longestStreak}d`} label="longest streak" glow={tier.glow} />
                <MiniStat value={String(data.activeDays)} label="active days" glow={tier.glow} />
                {topLang && <MiniStat value={`${topLang.pct}%`} label={topLang.name} glow={tier.glow} />}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-white/15 pt-[2.5cqw]">
            <span
              style={{
                fontFamily: "var(--font-jetbrains), monospace",
                fontSize: "1.9cqw",
                color: "rgba(255,255,255,0.45)",
              }}
            >
              YOUR YEAR IN CODE
            </span>
            <span
              style={{
                fontFamily: "var(--font-jetbrains), monospace",
                fontSize: "1.9cqw",
                color: "rgba(255,255,255,0.45)",
                textAlign: "right",
              }}
            >
              {SITE.url.replace(/^https?:\\/\\//, "")} · {SITE.author}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Vertical Story format keeps the poster composition, with a deliberately
  // narrower card so the complete card and all footer statistics fit.
  return (
    <div
      ref={innerRef}
      className={`relative overflow-hidden bg-ink ${className}`}
      style={baseStyle}
    >
      {backdrop}
      <div
        className="relative flex h-full w-full flex-col items-center"
        style={{ padding: "5.5cqw" }}
      >
        <div className="flex w-full items-center justify-between">
          <span
            style={{
              fontFamily: "var(--font-jetbrains), monospace",
              fontSize: "2.6cqw",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.22em",
              color: "rgba(255,255,255,0.75)",
            }}
          >
            {SITE.name} · {data.year}
          </span>
          <span
            style={{
              fontFamily: "var(--font-jetbrains), monospace",
              fontSize: "2.2cqw",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.12em",
              color: tier.glow,
              border: `2px solid ${tier.accent}88`,
              backgroundColor: `${tier.accent}1a`,
              borderRadius: 999,
              padding: "1cqw 3cqw",
            }}
          >
            {tier.rarity}
          </span>
        </div>

        <div className="mt-[3cqw] flex w-full flex-col">
          <div style={{ display: "flex", alignItems: "baseline", gap: "2cqw" }}>
            <span
              style={{
                fontSize: "6.4cqw",
                fontWeight: 700,
                color: "#fff",
                lineHeight: 1.1,
              }}
            >
              {data.name}
            </span>
            <span
              style={{
                fontFamily: "var(--font-jetbrains), monospace",
                fontSize: "3cqw",
                color: "rgba(255,255,255,0.55)",
              }}
            >
              @{data.username}
            </span>
          </div>
          <div
            style={{
              fontFamily: "var(--font-archivo-black), var(--font-space-grotesk), sans-serif",
              fontSize: "11cqw",
              textTransform: "uppercase",
              lineHeight: 0.98,
              letterSpacing: "-0.01em",
              color: tier.glow,
              marginTop: "1.6cqw",
              textShadow: `0 0 34px ${tier.accent}aa`,
            }}
          >
            {tier.name}
          </div>
        </div>

        {children && (
          <div
            className="flex w-full flex-1 items-center justify-center"
            style={{ minHeight: 0, marginTop: "3cqw" }}
          >
            {children}
          </div>
        )}

        <div
          className="flex w-full items-stretch"
          style={{
            marginTop: "3cqw",
            borderTop: `2px solid ${tier.accent}33`,
            paddingTop: "2.5cqw",
            gap: "3cqw",
          }}
        >
          <Stat value={data.totalContributions.toLocaleString("en-US")} label="contributions" glow={tier.glow} />
          <Stat value={`${data.longestStreak}d`} label="streak" glow={tier.glow} />
          <Stat value={String(data.activeDays)} label="active days" glow={tier.glow} />
          {topLang && <Stat value={`${topLang.pct}%`} label={topLang.name} glow={tier.glow} />}
        </div>

        <div
          className="flex w-full items-center justify-between"
          style={{ marginTop: "2.8cqw" }}
        >
          <span
            style={{
              fontFamily: "var(--font-jetbrains), monospace",
              fontSize: "2.2cqw",
              color: "rgba(255,255,255,0.45)",
            }}
          >
            certified {data.personality.title}
          </span>
          <span
            style={{
              fontFamily: "var(--font-jetbrains), monospace",
              fontSize: "2.2cqw",
              color: "rgba(255,255,255,0.45)",
            }}
          >
            {SITE.url.replace(/^https?:\\/\\//, "")} · by {SITE.author}
          </span>
        </div>
      </div>
    </div>
  );
}

function MiniStat({ value, label, glow }: { value: string; label: string; glow: string }) {
  return (
    <div className="min-w-0 rounded-lg border border-white/10 bg-black/20 px-[2cqw] py-[2cqw]">
      <div
        className="font-display font-bold leading-none"
        style={{
          fontSize: "3.5cqw",
          color: glow,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {value}
      </div>
      <div
        className="mt-[1cqw] truncate"
        style={{
          fontFamily: "var(--font-jetbrains), monospace",
          fontSize: "1.55cqw",
          textTransform: "uppercase",
          letterSpacing: "0.1em",
          color: "rgba(255,255,255,0.5)",
        }}
      >
        {label}
      </div>
    </div>
  );
}

function Stat({ value, label, glow }: { value: string; label: string; glow: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", minWidth: 0, flex: 1 }}>
      <span
        style={{
          fontSize: "4.6cqw",
          fontWeight: 700,
          lineHeight: 1,
          color: glow,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {value}
      </span>
      <span
        style={{
          fontFamily: "var(--font-jetbrains), monospace",
          fontSize: "1.9cqw",
          textTransform: "uppercase",
          letterSpacing: "0.18em",
          color: "rgba(255,255,255,0.5)",
          marginTop: "1cqw",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {label}
      </span>
    </div>
  );
}
