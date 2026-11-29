"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { CalendarDay } from "@/types/wrapped";

/**
 * The heatmap — 371 cells in a GitHub-shaped grid (7 rows × 53 columns).
 *
 * - mode="full": the signature timelapse — days light up one by one over
 *   ~8s, reporting the ticking month via onMonthChange.
 * - mode="ambient": the same grid, faster and dimmed, as a scene background.
 *
 * Colors are GitHub's own contribution scale. prefers-reduced-motion shows
 * the final state instantly.
 */

const FULL_MS = 8000;
const AMBIENT_MS = 2600;

const LEVEL_COLORS = ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"];

function level(count: number): number {
  if (count <= 0) return 0;
  if (count <= 3) return 1;
  if (count <= 6) return 2;
  if (count <= 9) return 3;
  return 4;
}

interface TimelapseProps {
  calendar: CalendarDay[];
  mode?: "full" | "ambient";
  onMonthChange?: (monthIndex: number) => void;
  className?: string;
}

export default function Timelapse({
  calendar,
  mode = "full",
  onMonthChange,
  className = "",
}: TimelapseProps) {
  const reduced = useReducedMotion();
  const totalMs = reduced ? 0 : mode === "full" ? FULL_MS : AMBIENT_MS;
  const perCellDelay = calendar.length > 0 ? totalMs / calendar.length : 0;
  const monthRef = useRef(-1);
  const [done, setDone] = useState(reduced);

  // Tick the month readout as the reveal sweeps through the year.
  useEffect(() => {
    if (!onMonthChange || mode !== "full" || calendar.length === 0) return;
    const first = new Date(`${calendar[0].date}T00:00:00Z`).getUTCMonth();
    if (reduced) {
      const last = new Date(
        `${calendar[calendar.length - 1].date}T00:00:00Z`
      ).getUTCMonth();
      onMonthChange(last);
      return;
    }

    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      // Clamp to [0, 1]: rAF timestamps can lag `start` in headless
      // browsers, backgrounded tabs or clock adjustments — a negative
      // progress would index the calendar out of bounds.
      const p = Math.min(1, Math.max(0, (now - start) / totalMs));
      const idx = Math.min(calendar.length - 1, Math.floor(p * calendar.length));
      const day = calendar[idx];
      if (day) {
        const m = new Date(`${day.date}T00:00:00Z`).getUTCMonth();
        if (m !== monthRef.current) {
          monthRef.current = m;
          onMonthChange(m);
        }
      }
      if (p < 1) raf = requestAnimationFrame(tick);
      else setDone(true);
    };
    onMonthChange(first);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calendar, reduced]);

  return (
    <div
      className={`grid grid-flow-col grid-rows-7 gap-[3px] ${className}`}
      role="img"
      aria-label="GitHub contribution calendar"
    >
      {calendar.map((day, i) => (
        <motion.span
          key={day.date}
          className="aspect-square w-full rounded-[2px]"
          style={{ backgroundColor: LEVEL_COLORS[level(day.count)] }}
          initial={{ opacity: 0, scale: 0.35 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            delay: perCellDelay > 0 ? i * perCellDelay : 0,
            duration: reduced ? 0 : 0.28,
            ease: "easeOut",
          }}
        />
      ))}
      {done && <span className="sr-only">timelapse complete</span>}
    </div>
  );
}
