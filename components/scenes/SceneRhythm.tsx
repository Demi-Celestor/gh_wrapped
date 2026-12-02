"use client";

import { motion, useReducedMotion } from "framer-motion";
import { CalendarClock, Coffee, Crown, Sun } from "lucide-react";
import type { WrappedData } from "@/types/wrapped";

export default function SceneRhythm({ data }: { data: WrappedData }) {
  const reduced = useReducedMotion();
  const max = Math.max(...data.dayOfWeek.map((day) => day.count), 1);
  const peakIndex = data.dayOfWeek.reduce(
    (best, day, index, values) => day.count > values[best].count ? index : best,
    0
  );
  const weekendShare = data.dayOfWeek[5].pct + data.dayOfWeek[6].pct;
  const total = data.dayOfWeek.reduce((sum, day) => sum + day.count, 0);

  const verdict =
    data.workStyle === "weekend-warrior"
      ? { icon: <Sun className="h-5 w-5" aria-hidden />, title: "weekend warrior", line: "While everyone brunches, you ship." }
      : data.workStyle === "corporate"
        ? { icon: <CalendarClock className="h-5 w-5" aria-hidden />, title: "corporate hours", line: "9-to-5 with occasional overtime drama." }
        : { icon: <Coffee className="h-5 w-5" aria-hidden />, title: "everyday coder", line: "A little bit of code, every single day." };

  return (
    <section className="flex h-full w-full flex-col items-center justify-center px-5 py-6 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: reduced ? 0 : 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-dim">your weekly rhythm</p>
        <h2 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">When do you ship?</h2>
      </motion.div>

      <div
        className="mt-7 grid h-[218px] w-full max-w-[440px] grid-cols-7 items-end gap-2 rounded-2xl border border-edge bg-panel/55 px-3 pb-3 pt-4 sm:gap-3 sm:px-4"
        role="img"
        aria-label={`Contributions by day of week, Monday to Sunday. Weekend share ${weekendShare} percent.`}
      >
        {data.dayOfWeek.map((day, index) => {
          const isWeekend = index >= 5;
          const isPeak = index === peakIndex;
          const height = Math.max(3, (day.count / max) * 100);
          const accent = isWeekend ? "#f0883e" : "#a371f7";
          const gradient = isWeekend
            ? "linear-gradient(180deg, #ffd08a 0%, #f0883e 42%, #a84d26 100%)"
            : "linear-gradient(180deg, #d2a8ff 0%, #a371f7 42%, #5b36a4 100%)";

          return (
            <div key={day.label} className="flex h-full min-w-0 flex-col items-center justify-end gap-2">
              <motion.div
                initial={{ opacity: 0, y: reduced ? 0 : 8, scale: 0.75 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: reduced ? 0 : 0.18 + index * 0.075, duration: reduced ? 0 : 0.3, type: "spring", stiffness: 260, damping: 18 }}
                className="h-4 font-mono text-[9px] font-semibold tabular-nums"
                style={{ color: isPeak ? accent : "#8b949e" }}
              >
                {day.count.toLocaleString("en-US")}
              </motion.div>

              <div className="relative h-[142px] w-full max-w-[42px] overflow-hidden rounded-xl border border-white/10 bg-black/25 shadow-inner">
                <motion.div
                  className="absolute inset-x-0 bottom-0 overflow-hidden rounded-t-lg"
                  initial={{ height: reduced ? `${height}%` : "0%" }}
                  animate={{ height: `${height}%` }}
                  transition={{ delay: reduced ? 0 : 0.12 + index * 0.09, type: "spring", stiffness: 115, damping: 17, mass: 0.72 }}
                  style={{
                    background: gradient,
                    boxShadow: `0 0 18px ${accent}${isPeak ? "88" : "55"}`,
                  }}
                >
                  <motion.span
                    aria-hidden
                    className="absolute inset-x-0 top-0 h-8"
                    initial={{ opacity: 0.2 }}
                    animate={{ opacity: reduced ? 0.18 : [0.15, 0.65, 0.2] }}
                    transition={{ delay: reduced ? 0 : 0.45 + index * 0.09, duration: 1.35, ease: "easeInOut" }}
                    style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.55), transparent)" }}
                  />
                </motion.div>
                {isPeak && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0, y: 6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ delay: reduced ? 0 : 0.9 + index * 0.08, type: "spring", stiffness: 300, damping: 16 }}
                    className="absolute left-1/2 top-2 z-10 -translate-x-1/2 rounded-full border border-gold/50 bg-[#241b0b]/90 p-1 text-gold"
                    title="Your most active weekday"
                  >
                    <Crown className="h-3 w-3" aria-hidden />
                  </motion.span>
                )}
              </div>

              <div className="text-center">
                <div className={`font-mono text-[10px] font-bold ${isPeak ? "text-fg" : "text-muted"}`}>{day.label}</div>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: reduced ? 0 : 0.55 + index * 0.08 }}
                  className="font-mono text-[9px] text-dim"
                >
                  {day.pct}%
                </motion.div>
              </div>
            </div>
          );
        })}
      </div>

      <motion.div
        initial={{ opacity: 0, y: reduced ? 0 : 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: reduced ? 0 : 1.15 }}
        className="mt-5 flex w-full max-w-[440px] items-center gap-3 rounded-2xl border border-edge bg-panel px-4 py-3"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink" style={{ background: data.personality.accent }}>
          {verdict.icon}
        </span>
        <div className="min-w-0 flex-1">
          <div className="font-display text-lg font-bold capitalize leading-tight" style={{ color: data.personality.accent }}>
            {verdict.title}
          </div>
          <div className="text-sm text-muted">{verdict.line}</div>
        </div>
        <div className="shrink-0 text-right">
          <div className="font-display text-lg font-bold tabular-nums text-fg">{total.toLocaleString("en-US")}</div>
          <div className="font-mono text-[8px] uppercase tracking-wider text-dim">weekly total</div>
        </div>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: reduced ? 0 : 1.35 }}
        className="mt-3 font-mono text-[11px] text-dim"
      >
        {weekendShare}% of your contributions landed on a weekend
      </motion.p>
    </section>
  );
}
