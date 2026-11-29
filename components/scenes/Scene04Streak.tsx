"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Flame } from "lucide-react";
import type { WrappedData } from "@/types/wrapped";
import CountUp from "@/components/ui/CountUp";
import { plural } from "@/lib/format";

const ACCENT = "#58a6ff"; // blue
const HEAT = ["#0e4429", "#006d32", "#26a641", "#39d353"];

/** Scene 4 — The Streak. Dot-chain motif growing, then the ghost-mode punchline. */
export default function Scene04Streak({ data }: { data: WrappedData }) {
  const reduced = useReducedMotion();
  const streak = data.longestStreak;
  const chain = Math.min(streak, 24);
  const dots = Array.from({ length: chain }, (_, i) => ({
    color: HEAT[Math.min(3, Math.floor((i / Math.max(1, chain)) * 4))],
  }));

  return (
    <div className="relative flex h-full w-full items-center justify-center px-6">
      <div className="flex w-full max-w-md flex-col items-center text-center">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted">
          your longest run
        </p>

        <h1 className="mt-3 font-display font-bold leading-none tracking-tight">
          <CountUp
            value={streak}
            className="text-[clamp(3.4rem,16vw,6.5rem)] tabular-nums"
          />
          <span className="block text-[clamp(1.3rem,5vw,2rem)]" style={{ color: ACCENT }}>
            {plural(streak, "day")} in a row.
          </span>
        </h1>

        {/* dot-chain motif: GitHub cells lighting up, flame at the end */}
        <div className="mt-8 flex items-center gap-1" aria-hidden>
          {dots.map((d, i) => (
            <motion.span
              key={i}
              className="h-2.5 w-2.5 rounded-[2px]"
              style={{ backgroundColor: d.color }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={
                reduced
                  ? { duration: 0 }
                  : {
                      delay: 0.8 + i * 0.09,
                      type: "spring",
                      stiffness: 500,
                      damping: 20,
                    }
              }
            />
          ))}
          <motion.span
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={
              reduced
                ? { duration: 0 }
                : { delay: 0.8 + chain * 0.09 + 0.12, type: "spring", stiffness: 320, damping: 12 }
            }
            style={{ color: ACCENT, filter: `drop-shadow(0 0 8px ${ACCENT}88)` }}
          >
            <Flame className="ml-1 h-5 w-5" />
          </motion.span>
        </div>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduced ? 0 : 2.2, duration: 0.5 }}
          className="mt-8 max-w-sm text-balance text-sm leading-relaxed text-muted"
        >
          Your longest disappearance:{" "}
          <span className="font-semibold text-fg">
            {plural(data.longestGap, "day")}
          </span>
          . We kept your seat warm.
        </motion.p>
      </div>
    </div>
  );
}
