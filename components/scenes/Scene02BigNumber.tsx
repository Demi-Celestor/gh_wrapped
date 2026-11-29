"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { WrappedData } from "@/types/wrapped";
import CountUp from "@/components/ui/CountUp";
import { plural } from "@/lib/format";

const ACCENT = "#3fb950"; // green

/** Scene 2 — The Big Number. Count-up, particle burst, the "you showed up" line. */
export default function Scene02BigNumber({ data }: { data: WrappedData }) {
  const reduced = useReducedMotion();
  const [burst, setBurst] = useState(false);
  const perDay = Math.round(data.perDayAvg);
  const perWeek = Math.round(data.perWeekAvg);

  const particles = Array.from({ length: reduced ? 0 : 26 }, (_, i) => {
    const angle = (i / 26) * Math.PI * 2 + i * 0.7;
    const dist = 70 + (i % 7) * 26;
    return {
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist,
      size: 3 + (i % 4) * 2,
      color: i % 3 === 0 ? ACCENT : i % 3 === 1 ? "#a371f7" : "#58a6ff",
    };
  });

  return (
    <div className="relative flex h-full w-full items-center justify-center px-6">
      <div className="relative flex flex-col items-center text-center">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted">
          you shipped
        </p>

        <div className="relative mt-3">
          <CountUp
            value={data.totalContributions}
            onComplete={() => setBurst(true)}
            className="font-display text-[clamp(3.4rem,16vw,7rem)] font-bold leading-none tabular-nums"
          />
          {/* particle burst */}
          {burst &&
            particles.map((p, i) => (
              <motion.span
                key={i}
                className="absolute left-1/2 top-1/2 rounded-full"
                style={{ width: p.size, height: p.size, backgroundColor: p.color }}
                initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                animate={{ x: p.x, y: p.y, opacity: 0, scale: 0.2 }}
                transition={{ duration: 1 + (i % 5) * 0.15, ease: [0.16, 1, 0.3, 1] }}
              />
            ))}
        </div>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduced ? 0 : 1.6, duration: 0.5 }}
          className="mt-4 max-w-sm text-balance text-sm leading-relaxed text-muted"
        >
          That&apos;s ~{perDay.toLocaleString("en-US")} a day,{" "}
          {perWeek.toLocaleString("en-US")} a week. You showed up{" "}
          <span style={{ color: ACCENT }} className="font-semibold">
            {plural(data.activeDays, "day")}
          </span>{" "}
          this year.
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: reduced ? 0 : 2.2 }}
          className="mt-2 font-mono text-[11px] text-dim"
        >
          yes, that one commit was 4,000 lines. we don&apos;t judge.
        </motion.p>
      </div>
    </div>
  );
}
