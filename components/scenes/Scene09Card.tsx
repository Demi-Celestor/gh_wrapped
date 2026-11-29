"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { WrappedData } from "@/types/wrapped";
import { tierFor, nextTier } from "@/lib/tiers";
import TierCard from "@/components/ui/TierCard";

/**
 * Scene 9 — THE TIER REVEAL. The main attraction.
 *
 * Beats: (1) suspense — "determining your rank…" with shaking silhouette
 * card, (2) SLAM — the tier name hits with a ray burst, (3) the full holo
 * card pops in with its shimmer, plus a "X away from next tier" nudge for
 * the bottom tiers (pure flex fuel at the top two).
 */
export default function Scene09Card({ data }: { data: WrappedData }) {
  const reduced = useReducedMotion();
  const tier = tierFor(data.totalContributions);
  const upcoming = nextTier(data.totalContributions);
  const [phase, setPhase] = useState<"suspense" | "slam" | "card">("suspense");

  useEffect(() => {
    if (reduced) {
      setPhase("card");
      return;
    }
    const t1 = setTimeout(() => setPhase("slam"), 1400);
    const t2 = setTimeout(() => setPhase("card"), 2600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [reduced]);

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-y-auto px-6 py-8">
      {/* radial backdrop in tier color */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(75% 50% at 50% 40%, ${tier.accent}26, transparent 70%)`,
        }}
      />

      <AnimatePresence mode="wait">
        {/* ─── beat 1: suspense ─── */}
        {phase === "suspense" && (
          <motion.div
            key="suspense"
            exit={{ opacity: 0, scale: 1.15 }}
            transition={{ duration: 0.3 }}
            className="relative flex flex-col items-center"
          >
            <motion.div
              animate={reduced ? undefined : { rotate: [-2.5, 2.5, -2.5], y: [0, -6, 0] }}
              transition={{ duration: 0.32, repeat: Infinity }}
              className="flex aspect-[3/4] w-[170px] items-center justify-center rounded-[20px] border border-dashed border-edge bg-panel"
            >
              <div className="flex flex-col items-center gap-2">
                <span className="h-14 w-14 animate-pulse rounded-full bg-panel2" />
                <span className="h-3 w-24 animate-pulse rounded bg-panel2" />
                <span className="h-3 w-16 animate-pulse rounded bg-panel2" />
              </div>
            </motion.div>
            <p className="mt-6 font-mono text-sm text-muted" aria-live="polite">
              determining your rank…
            </p>
          </motion.div>
        )}

        {/* ─── beat 2: SLAM ─── */}
        {phase === "slam" && (
          <motion.div
            key="slam"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.22 }}
            className="relative flex flex-col items-center"
          >
            {/* burst rays */}
            {!reduced &&
              Array.from({ length: 14 }).map((_, i) => {
                const angle = (i / 14) * Math.PI * 2;
                return (
                  <motion.span
                    key={i}
                    className="absolute left-1/2 top-1/2 h-[2.5px] w-16 origin-left rounded-full"
                    style={{ backgroundColor: tier.holo[i % 3] }}
                    initial={{ x: 0, y: 0, opacity: 1, rotate: (angle * 180) / Math.PI }}
                    animate={{
                      x: Math.cos(angle) * 150,
                      y: Math.sin(angle) * 150,
                      opacity: 0,
                    }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  />
                );
              })}

            <motion.div
              initial={{ scale: 3, opacity: 0, rotate: -6 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 380, damping: 22 }}
              className="font-slam uppercase leading-none tracking-tight"
              style={{
                fontSize: "clamp(2.6rem, 13vw, 5.5rem)",
                color: tier.glow,
                textShadow: `0 0 40px ${tier.accent}cc, 0 4px 0 rgba(0,0,0,0.4)`,
              }}
            >
              {tier.name}
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="mt-3 rounded-full border px-4 py-1 font-mono text-xs uppercase tracking-widest"
              style={{
                borderColor: `${tier.accent}88`,
                color: tier.glow,
                backgroundColor: `${tier.accent}14`,
              }}
            >
              {tier.rarity} · {tier.vibe}
            </motion.div>
          </motion.div>
        )}

        {/* ─── beat 3: the holo card ─── */}
        {phase === "card" && (
          <motion.div
            key="card"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="relative flex w-full max-w-[330px] flex-col items-center"
          >
            <TierCard data={data} tier={tier} />

            {/* next-tier nudge / top-tier flex */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-4 text-center"
            >
              {upcoming ? (
                <p className="font-mono text-[11px] text-dim">
                  {(upcoming.min - data.totalContributions).toLocaleString("en-US")} more
                  contributions until{" "}
                  <span style={{ color: upcoming.glow }}>{upcoming.name}</span>
                </p>
              ) : (
                <p className="font-mono text-[11px]" style={{ color: tier.glow }}>
                  there is nothing above this. you found the ceiling.
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
