"use client";

import { useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import type { WrappedData } from "@/types/wrapped";
import { tierFor, type Tier } from "@/lib/tiers";
import { formatDayShort } from "@/lib/format";
import { SITE } from "@/lib/site";

/**
 * THE card. Premium holo-trading-card build:
 *
 *  - foil: rainbow conic-gradient ring that catches light as it tilts
 *  - double frame: outer foil border + inner hairline frame with corner accents
 *  - gloss: top-down sheen + pointer-tracking glare streak
 *  - holo shimmer sweep + per-rarity sparkle field
 *  - emblem watermark, holo name strip, serial №, stat block, personality
 *  - 3:4 portrait; everything sized in cqw so a 1080px-wide render looks
 *    identical to the 330px on-screen card (html-to-image at pixelRatio).
 *
 * `interactive` disables pointer tracking (capture/reduced-motion uses).
 */

interface TierCardProps {
  data: WrappedData;
  tier?: Tier;
  interactive?: boolean; // pointer tilt + glare
  className?: string;
}

export default function TierCard({
  data,
  tier: tierProp,
  interactive = true,
  className = "",
}: TierCardProps) {
  const tier = tierProp ?? tierFor(data.totalContributions);
  const reduced = useReducedMotion();
  const live = interactive && !reduced;

  const wrapRef = useRef<HTMLDivElement>(null);
  const [glare, setGlare] = useState({ x: 50, y: 50, o: 0 });

  // 3D tilt: ±12° both axes, spring-smoothed.
  const rx = useSpring(useMotionValue(0), { stiffness: 260, damping: 22 });
  const ry = useSpring(useMotionValue(0), { stiffness: 260, damping: 22 });

  function onPointerMove(e: React.PointerEvent) {
    if (!live || !wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width; // 0..1
    const py = (e.clientY - rect.top) / rect.height;
    ry.set((px - 0.5) * 22);
    rx.set((0.5 - py) * 18);
    setGlare({ x: px * 100, y: py * 100, o: 1 });
  }
  function onPointerLeave() {
    rx.set(0);
    ry.set(0);
    setGlare((g) => ({ ...g, o: 0 }));
  }

  const topLang = data.languages[0];
  const topRepo = data.topRepos[0];
  // Serial №: deterministic per user+year+tier — feels like a print run.
  const serial = `№ ${String(
    (data.username.split("").reduce((a, c) => a + c.charCodeAt(0), 0) * 31 +
      data.year * 7 +
      tier.min) %
      99999
  ).padStart(5, "0")}`;

  return (
    <div
      ref={wrapRef}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      style={{ perspective: 1000 }}
      className={`w-full ${className}`}
    >
      <motion.div
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 220, damping: 20 }}
        className="relative w-full"
      >
        {/* ═══ layer 0 — foil: rainbow ring behind the card face ═══ */}
        <div
          aria-hidden
          className="absolute -inset-[1.5%] rounded-[26px]"
          style={{
            background: `conic-gradient(from 210deg, ${tier.holo[0]}, ${tier.holo[1]}, ${tier.holo[2]}, ${tier.holo[0]})`,
            opacity: 0.9,
            filter: "saturate(1.35)",
            transform: "translateZ(-2px)",
          }}
        />

        {/* ═══ layer 1 — the card face ═══ */}
        <div
          className="relative aspect-[3/4] w-full overflow-hidden rounded-[22px] border border-white/25"
          style={{
            containerType: "inline-size", // cqw units below size with the card
            background: `linear-gradient(160deg, ${tier.gradient[0]}, ${tier.gradient[1]} 72%)`,
            boxShadow: `0 30px 70px -20px ${tier.accent}66, inset 0 1px 0 rgba(255,255,255,0.18)`,
          }}
        >
          {/* fine texture — diagonal micro-lines, like card stock */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.05]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(45deg, #fff 0 1px, transparent 1px 4px)",
            }}
          />

          {/* holo shimmer — animated diagonal rainbow sweep */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-70 mix-blend-overlay"
            style={{
              background: `linear-gradient(115deg, transparent 30%, ${tier.holo[0]}55 45%, ${tier.holo[1]}55 50%, ${tier.holo[2]}55 55%, transparent 70%)`,
              backgroundSize: "260% 260%",
              animation: reduced ? undefined : "ghw-holo 5.5s linear infinite",
            }}
          />

          {/* fixed gloss — top-down sheen */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(255,255,255,0.14) 0%, transparent 28%, transparent 78%, rgba(255,255,255,0.06) 100%)",
            }}
          />

          {/* pointer-tracking glare streak */}
          {live && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: glare.o,
                background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.3), transparent 55%)`,
              }}
            />
          )}

          {/* giant emblem watermark */}
          <div
            aria-hidden
            className="pointer-events-none absolute -right-3 top-10 select-none font-slam leading-none"
            style={{
              fontSize: "clamp(60px, 34cqw, 200px)",
              width: "100%",
              textAlign: "center",
              color: tier.accent,
              opacity: 0.13,
              transform: "rotate(90deg)",
              transformOrigin: "center",
              letterSpacing: "0.08em",
            }}
          >
            {tier.emblem}
          </div>

          {/* scattered sparkles — density scales with rarity */}
          <Sparkles tier={tier} reduced={!!reduced} />

          {/* ═══ layer 2 — inner frame with corner ticks ═══ */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-[3.2%] rounded-[14px]"
            style={{
              border: `1px solid ${tier.accent}30`,
            }}
          >
            {(["left-[-1px] top-[-1px] border-l-2 border-t-2",
               "right-[-1px] top-[-1px] border-r-2 border-t-2",
               "bottom-[-1px] left-[-1px] border-b-2 border-l-2",
               "bottom-[-1px] right-[-1px] border-b-2 border-r-2"] as const).map(
              (pos) => (
                <span
                  key={pos}
                  className={`absolute h-[3.2cqw] w-[3.2cqw] ${pos}`}
                  style={{ borderColor: tier.accent }}
                />
              )
            )}
          </div>

          {/* ═══ layer 3 — content ═══ */}
          <div className="relative flex h-full flex-col p-[6.5%]">
            {/* header: brand + rarity chip */}
            <div className="flex items-center justify-between">
              <span className="font-mono text-[clamp(8px,2.6cqw,13px)] font-bold uppercase tracking-widest text-white/80">
                {SITE.name} · {data.year}
              </span>
              <span
                className="rounded-full border px-[6%] py-[2%] font-mono text-[clamp(7px,2.4cqw,12px)] font-bold uppercase tracking-wider"
                style={{
                  borderColor: `${tier.accent}88`,
                  color: tier.glow,
                  backgroundColor: `${tier.accent}1a`,
                  boxShadow: `0 0 12px ${tier.accent}44`,
                }}
              >
                {tier.rarity}
              </span>
            </div>

            {/* avatar + name */}
            <div className="mt-[4.5%] flex items-center gap-[4%]">
              <span
                className="shrink-0 rounded-full p-[2px]"
                style={{
                  background: `conic-gradient(from 180deg, ${tier.holo[0]}, ${tier.holo[1]}, ${tier.holo[2]}, ${tier.holo[0]})`,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={data.avatarUrl}
                  alt={`${data.name}'s avatar`}
                  className="rounded-full border border-white/20 object-cover"
                  style={{ width: "clamp(34px, 11cqw, 52px)", height: "clamp(34px, 11cqw, 52px)" }}
                />
              </span>
              <span className="min-w-0">
                <span className="block truncate font-display text-[clamp(13px,4.4cqw,22px)] font-bold leading-tight text-white">
                  {data.name}
                </span>
                <span className="block truncate font-mono text-[clamp(9px,3cqw,14px)] text-white/60">
                  @{data.username}
                </span>
              </span>
            </div>

            {/* THE tier name — slam face on a holo strip */}
            <div className="mt-[4%]">
              <div
                className="-mx-[2%] overflow-hidden rounded-md px-[2%] py-[0.5%]"
                style={{
                  background: `linear-gradient(100deg, ${tier.accent}22, transparent 30%, transparent 70%, ${tier.accent}22)`,
                }}
              >
                <div
                  className="font-slam uppercase leading-[0.95] tracking-tight"
                  style={{
                    fontSize: "clamp(22px, 9.5cqw, 54px)",
                    color: tier.glow,
                    textShadow: `0 0 24px ${tier.accent}aa, 0 2px 0 rgba(0,0,0,0.35)`,
                  }}
                >
                  {tier.name}
                </div>
              </div>
              <div className="mt-[2%] font-mono text-[clamp(8px,2.8cqw,13px)] text-white/55">
                {tier.tagline}
              </div>
            </div>

            {/* stat block */}
            <div className="mt-auto">
              <div
                className="font-display text-[clamp(26px,11cqw,58px)] font-bold leading-none tabular-nums text-white"
                style={{ textShadow: "0 2px 12px rgba(0,0,0,0.5)" }}
              >
                {data.totalContributions.toLocaleString("en-US")}
              </div>
              <div className="font-mono text-[clamp(7px,2.6cqw,12px)] uppercase tracking-[0.2em] text-white/60">
                contributions
              </div>

              {/* mini stat chips */}
              <div className="mt-[4%] flex flex-wrap gap-[2.5%]">
                <Chip label={`${data.longestStreak}d streak`} />
                <Chip label={`${data.activeDays} active`} />
                {topLang && <Chip label={`${topLang.name} ${topLang.pct}%`} dot={topLang.color} />}
                <Chip label={`peak ${data.peakDay.count} · ${formatDayShort(data.peakDay.date)}`} />
                {topRepo && <Chip label={topRepo.name} />}
              </div>

              {/* divider + personality + serial + branding */}
              <div className="mt-[5%] border-t border-white/15 pt-[3.5%]">
                <div className="flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-mono text-[clamp(7px,2.2cqw,10px)] uppercase tracking-widest text-white/40">
                      certified
                    </div>
                    <div
                      className="truncate font-display text-[clamp(10px,3.4cqw,16px)] font-semibold"
                      style={{ color: tier.glow }}
                    >
                      {data.personality.title}
                    </div>
                    <div className="mt-[0.8%] font-mono text-[clamp(6px,2cqw,9px)] tracking-wider text-white/35">
                      {serial} · {tier.rarity} print
                    </div>
                  </div>
                  <div className="shrink-0 text-right font-mono text-[clamp(7px,2.2cqw,10px)] leading-relaxed text-white/40">
                    <div>{SITE.url.replace(/^https?:\/\//, "")}</div>
                    <div>by {SITE.author}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ═══ card back edge — 3D thickness on tilt ═══ */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 rounded-[22px] border border-white/10"
          style={{
            background: `linear-gradient(160deg, ${tier.gradient[1]}, ${tier.gradient[0]})`,
            transform: "translateZ(-14px) translateY(8px) scale(0.98)",
          }}
        />
      </motion.div>
    </div>
  );
}

/* ───────────────────────── pieces ───────────────────────── */

function Chip({ label, dot }: { label: string; dot?: string }) {
  return (
    <span className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/25 px-[3%] py-[1.6%] font-mono text-[clamp(7px,2.5cqw,12px)] text-white/75 backdrop-blur-sm">
      {dot && (
        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: dot }} aria-hidden />
      )}
      {label}
    </span>
  );
}

/** Static sparkle field, per-tier density. Pure CSS twinkle (GPU friendly,
 *  survives html-to-image capture at any pixelRatio). */
function Sparkles({ tier, reduced }: { tier: Tier; reduced: boolean }) {
  const count = { Common: 5, Rare: 8, Epic: 11, Legendary: 15 }[tier.rarity] ?? 5;
  const seeds = Array.from({ length: count }, (_, i) => {
    // deterministic scatter so SSR and capture agree
    const a = Math.sin(i * 12.9898 + tier.min) * 43758.5453;
    const b = Math.sin(i * 78.233 + tier.max) * 12543.1234;
    return {
      left: `${(Math.abs(a) % 1) * 100}%`,
      top: `${(Math.abs(b) % 1) * 100}%`,
      size: 2 + (i % 3),
      delay: (i * 0.47) % 3,
      dur: 1.8 + ((i * 0.7) % 1.6),
    };
  });
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {seeds.map((s, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-white"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            opacity: 0.75,
            animation: reduced ? undefined : `ghw-twinkle ${s.dur}s ease-in-out ${s.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
}
