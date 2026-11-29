"use client";

import type { ReactNode } from "react";
import type { WrappedData } from "@/types/wrapped";
import { tierFor } from "@/lib/tiers";
import { SITE } from "@/lib/site";

/**
 * Download formats — each renders at true platform-native pixel sizes:
 *
 *   story  9:16  1080×1920  Instagram/Facebook/WhatsApp story
 *   post   1:1   1080×1080  Instagram/Facebook feed post, Twitter/X
 *   card   3:4   1080×1440  the trading card itself, print-sharp
 *
 * The frames are rendered off-screen at EXACT width and height in px (no
 * aspect-ratio tricks), so html-to-image with pixelRatio:1 yields precise
 * dimensions every time. All type is sized in cqw (container queries) so
 * the same markup scales from 1080px down to the in-app preview.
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

/**
 * A full-bleed share frame: gradient backdrop in tier colors, ambient glow,
 * headline block, stat row, and a slot for the card (children). Used both
 * for downloads and for the on-screen format previews in Scene 10.
 */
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

  return (
    <div
      ref={innerRef}
      className={`relative overflow-hidden bg-ink ${className}`}
      style={{
        width: format.width,
        height: format.height,
        containerType: "inline-size",
        fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
        background: `
          radial-gradient(120% 80% at 50% -10%, ${tier.gradient[0]} 0%, transparent 60%),
          radial-gradient(100% 60% at 50% 110%, ${tier.accent}26 0%, transparent 60%),
          #0d1117
        `,
      }}
    >
      {/* scattered backdrop sparkles */}
      <div aria-hidden className="absolute inset-0">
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

      {/* content column */}
      <div
        className="relative flex h-full w-full flex-col items-center"
        style={{ padding: "5.5cqw" }}
      >
        {/* header row */}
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

        {/* headline: name + handle + tier slam */}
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
              fontSize: format.id === "story" ? "11cqw" : "8.4cqw",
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

        {/* the card (or custom content) */}
        {children && (
          <div
            className="flex w-full justify-center"
            style={{ marginTop: "4cqw", flex: 1 }}
          >
            {children}
          </div>
        )}

        {/* stat row */}
        <div
          className="flex w-full items-stretch"
          style={{
            marginTop: "4cqw",
            borderTop: `2px solid ${tier.accent}33`,
            paddingTop: "3cqw",
            gap: "3cqw",
          }}
        >
          <Stat value={data.totalContributions.toLocaleString("en-US")} label="contributions" glow={tier.glow} />
          <Stat value={`${data.longestStreak}d`} label="streak" glow={tier.glow} />
          <Stat value={`${data.activeDays}`} label="active days" glow={tier.glow} />
          {topLang && <Stat value={`${topLang.pct}%`} label={topLang.name} glow={tier.glow} />}
        </div>

        {/* branding footer */}
        <div
          className="flex w-full items-center justify-between"
          style={{ marginTop: "3.4cqw" }}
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
            {SITE.url.replace(/^https?:\/\//, "")} · by {SITE.author}
          </span>
        </div>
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
