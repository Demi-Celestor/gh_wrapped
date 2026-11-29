"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { WrappedData } from "@/types/wrapped";
import CountUp from "@/components/ui/CountUp";
import { formatDay } from "@/lib/format";

const ACCENT = "#f778ba"; // pink

/** Scene 5 — The Peak. "March 14. 58 contributions in one day." */
export default function Scene05Peak({ data }: { data: WrappedData }) {
  const reduced = useReducedMotion();
  const { date, count } = data.peakDay;
  const ratio = Math.max(1, Math.round(count / Math.max(0.5, data.perDayAvg)));

  return (
    <div className="relative flex h-full w-full items-center justify-center px-6">
      <div className="flex w-full max-w-md flex-col items-center text-center">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted">
          your biggest day
        </p>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
          className="mt-3 font-display font-bold leading-[1.05] tracking-tight"
          style={{ color: ACCENT, fontSize: "clamp(2.6rem, 12vw, 5rem)" }}
        >
          {formatDay(date)}.
        </motion.h1>

        <p className="mt-4 font-display text-[clamp(1.4rem,6vw,2.4rem)] font-semibold leading-tight">
          <CountUp value={count} className="tabular-nums" /> contributions
          <br />
          in one day.
        </p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduced ? 0 : 1.5 }}
          className="mt-6 flex flex-col items-center gap-3"
        >
          <span className="rounded-full border border-edge bg-panel px-3 py-1 font-mono text-xs text-muted">
            that&apos;s {ratio.toLocaleString("en-US")}× your average day
          </span>
          <p className="max-w-xs text-balance text-sm italic leading-relaxed text-dim">
            What were you building? (Don&apos;t answer. We&apos;re scared.)
          </p>
        </motion.div>
      </div>
    </div>
  );
}
