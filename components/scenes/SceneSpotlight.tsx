"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Star, Users } from "lucide-react";
import type { WrappedData } from "@/types/wrapped";
import CountUp from "@/components/ui/CountUp";

/**
 * Scene — Spotlight: total stars across repos + follower count.
 * "X people watch you code." Punchy, stat-flexing, short.
 */
export default function SceneSpotlight({ data }: { data: WrappedData }) {
  const reduced = useReducedMotion();
  const fmtK = (n: number) => (n >= 10_000 ? `${(n / 1000).toFixed(0)}k` : n.toLocaleString("en-US"));

  return (
    <section className="flex h-full w-full flex-col items-center justify-center gap-8 px-6 py-8">
      <motion.p
        initial={{ opacity: 0, y: reduced ? 0 : 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="font-mono text-xs uppercase tracking-[0.25em] text-dim"
      >
        the audience check
      </motion.p>

      <motion.div
        initial={{ opacity: 0, scale: reduced ? 1 : 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 18 }}
        className="flex w-full max-w-sm flex-col gap-4"
      >
        {/* stars */}
        <div className="flex items-center gap-4 rounded-2xl border border-edge bg-panel p-5">
          <span
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
            style={{ background: "rgba(227,179,65,0.15)", color: "#e3b341" }}
          >
            <Star className="h-6 w-6" aria-hidden />
          </span>
          <div className="min-w-0">
            <div className="ghw-num-glow font-display text-3xl font-bold tabular-nums text-fg" style={{ ["--glow" as string]: "#e3b341" }}>
              <CountUp value={data.totalStars} />
            </div>
            <div className="font-mono text-[11px] uppercase tracking-widest text-dim">
              stars across your repos
            </div>
          </div>
        </div>

        {/* followers */}
        <div className="flex items-center gap-4 rounded-2xl border border-edge bg-panel p-5">
          <span
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
            style={{ background: "rgba(163,113,247,0.15)", color: "#a371f7" }}
          >
            <Users className="h-6 w-6" aria-hidden />
          </span>
          <div className="min-w-0">
            <div className="ghw-num-glow font-display text-3xl font-bold tabular-nums text-fg" style={{ ["--glow" as string]: "#a371f7" }}>
              <CountUp value={data.followers} />
            </div>
            <div className="font-mono text-[11px] uppercase tracking-widest text-dim">
              people watch you code
            </div>
          </div>
        </div>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: reduced ? 0 : 1.2 }}
        className="max-w-xs text-center text-sm text-muted"
      >
        {data.followers >= 1000
          ? `${fmtK(data.followers)} followers and ${fmtK(data.totalStars)} stars — you're not just coding, you're broadcasting.`
          : data.totalStars >= 100
            ? `${fmtK(data.totalStars)} stars earned. The people have voted.`
            : "Every commit is a performance, even with an audience of one."}
      </motion.p>
    </section>
  );
}
