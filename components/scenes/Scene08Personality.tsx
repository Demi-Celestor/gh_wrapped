"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";
import type { WrappedData } from "@/types/wrapped";
import { plural } from "@/lib/format";

/** Scene 8 — The Personality. THE shareable scene: archetype title,
 *  one-line roast, custom accent color, the qualifying stat. */
export default function Scene08Personality({ data }: { data: WrappedData }) {
  const reduced = useReducedMotion();
  const p = data.personality;

  // The stat that earned them the badge, by archetype.
  const why: Record<string, string> = {
    marathoner: plural(data.longestStreak, "day") + " unbroken streak",
    ghost: plural(data.longestGap, "day") + " off the grid",
    "pr-machine": plural(data.breakdown.prs, "pull request") + " opened",
    polyglot: `${data.languages.filter((l) => l.pct > 10).length || data.languages.length} languages above the fold`,
    specialist: `${data.languages[0]?.pct ?? 100}% ${data.languages[0]?.name ?? "one thing"}`,
    founder: plural(data.breakdown.newRepos, "new repo") + " started",
    reviewer: plural(data.breakdown.reviews, "review") + " given",
    perfectionist: plural(data.breakdown.issues, "issue") + " filed",
    consistent: plural(data.activeDays, "day") + " of quiet showing up",
  };

  return (
    <div className="relative flex h-full w-full items-center justify-center px-6">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(70% 45% at 50% 45%, ${p.accent}1f, transparent 75%)`,
        }}
      />
      <div className="relative flex w-full max-w-md flex-col items-center text-center">
        <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-muted">
          <Sparkles className="h-3.5 w-3.5" style={{ color: p.accent }} aria-hidden />
          your developer personality
        </p>

        <motion.h1
          initial={{ opacity: 0, scale: 0.85, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={
            reduced
              ? { duration: 0 }
              : { type: "spring", stiffness: 200, damping: 18, delay: 0.25 }
          }
          className="mt-5 font-display font-bold leading-[1.02] tracking-tight"
          style={{ color: p.accent, fontSize: "clamp(2.2rem, 10vw, 4.2rem)" }}
        >
          {p.title}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduced ? 0 : 0.75, duration: 0.45 }}
          className="mt-4 max-w-sm text-balance text-base leading-relaxed text-muted"
        >
          {p.description}
        </motion.p>

        <motion.span
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: reduced ? 0 : 1.05, type: "spring", stiffness: 300, damping: 18 }}
          className="mt-7 rounded-full border px-4 py-1.5 font-mono text-xs"
          style={{
            borderColor: `${p.accent}66`,
            color: p.accent,
            backgroundColor: `${p.accent}12`,
          }}
        >
          {why[p.id] ?? "certified"}
        </motion.span>

        {/* secondary badges — collectible-style chips, 0–2 */}
        {p.badges.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reduced ? 0 : 1.4 }}
            className="mt-6 flex flex-wrap items-center justify-center gap-2"
          >
            {p.badges.map((b, i) => (
              <motion.span
                key={b.id}
                initial={{ opacity: 0, scale: 0.7, rotate: reduced ? 0 : -6 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{
                  delay: reduced ? 0 : 1.55 + i * 0.18,
                  type: "spring",
                  stiffness: 320,
                  damping: 16,
                }}
                className="flex items-center gap-2 rounded-xl border px-3 py-2"
                style={{
                  borderColor: `${p.accent}44`,
                  backgroundColor: `${p.accent}0d`,
                }}
              >
                <Sparkles className="h-3.5 w-3.5" style={{ color: p.accent }} aria-hidden />
                <span className="text-left">
                  <span className="block font-display text-xs font-bold" style={{ color: p.accent }}>
                    {b.label}
                  </span>
                  <span className="block font-mono text-[10px] text-dim">{b.detail}</span>
                </span>
              </motion.span>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
