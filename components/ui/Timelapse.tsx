"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { CalendarDay } from "@/types/wrapped";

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
  activeMonth?: number;
  year?: number;
  className?: string;
}

export default function Timelapse({
  calendar,
  mode = "full",
  onMonthChange,
  activeMonth,
  year,
  className = "",
}: TimelapseProps) {
  const reduced = useReducedMotion();
  const totalMs = reduced ? 0 : mode === "full" ? FULL_MS : AMBIENT_MS;
  const perCellDelay = calendar.length > 0 ? totalMs / calendar.length : 0;
  const monthRef = useRef(-1);
  const [done, setDone] = useState(!!reduced);

  // Drive the month readout from the requested year only. GitHub's calendar
  // includes padding days from adjacent years; those must not create blank or
  // out-of-order month states in the detail panel.
  useEffect(() => {
    if (!onMonthChange || mode !== "full" || calendar.length === 0) return;

    const yearEntries = calendar
      .map((day) => ({ day, month: new Date(`${day.date}T00:00:00Z`).getUTCMonth(), dateYear: Number(day.date.slice(0, 4)) }))
      .filter((entry) => year === undefined || entry.dateYear === year);

    if (yearEntries.length === 0) {
      onMonthChange(0);
      setDone(true);
      return;
    }

    const firstMonth = yearEntries[0].month;
    const lastMonth = yearEntries[yearEntries.length - 1].month;
    monthRef.current = firstMonth;
    onMonthChange(firstMonth);

    if (reduced) {
      onMonthChange(lastMonth);
      setDone(true);
      return;
    }

    setDone(false);
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - start) / totalMs));
      const entryIndex = Math.min(yearEntries.length - 1, Math.floor(progress * yearEntries.length));
      const currentMonth = yearEntries[entryIndex]?.month;

      if (currentMonth !== undefined && currentMonth !== monthRef.current) {
        monthRef.current = currentMonth;
        onMonthChange(currentMonth);
      }

      if (progress < 1) raf = requestAnimationFrame(tick);
      else setDone(true);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [calendar, mode, onMonthChange, reduced, totalMs, year]);

  return (
    <div
      className={`grid grid-flow-col grid-rows-7 gap-[3px] ${className}`}
      role="img"
      aria-label="GitHub contribution calendar"
    >
      {calendar.map((day, index) => {
        const intensity = level(day.count);
        const date = new Date(`${day.date}T00:00:00Z`);
        const isFocusedMonth =
          activeMonth !== undefined &&
          date.getUTCMonth() === activeMonth &&
          (year === undefined || date.getUTCFullYear() === year);
        const activeGlow = intensity > 0
          ? `0 0 ${3 + intensity * 2}px ${LEVEL_COLORS[intensity]}88`
          : "none";

        return (
          <motion.span
            key={day.date}
            title={`${day.date}: ${day.count} contributions`}
            className="aspect-square w-full rounded-[3px]"
            style={{
              background: intensity === 0
                ? LEVEL_COLORS[0]
                : `linear-gradient(145deg, ${LEVEL_COLORS[intensity]}, ${LEVEL_COLORS[Math.max(1, intensity - 1)]})`,
              border: isFocusedMonth ? "1px solid rgba(240,136,62,0.82)" : "1px solid rgba(255,255,255,0.045)",
              boxShadow: isFocusedMonth ? `0 0 10px ${LEVEL_COLORS[intensity]}aa, 0 0 0 1px rgba(240,136,62,0.24)` : activeGlow,
              transformOrigin: "center",
            }}
            initial={{ opacity: 0, scale: 0.3, rotate: index % 2 === 0 ? -8 : 8 }}
            animate={{
              opacity: isFocusedMonth ? 1 : intensity > 0 ? 0.98 : 0.78,
              scale: 1,
              rotate: 0,
              filter: intensity > 0 ? "brightness(1.14) saturate(1.15)" : "brightness(0.88)",
            }}
            transition={{
              delay: perCellDelay > 0 ? index * perCellDelay : 0,
              duration: reduced ? 0 : 0.24,
              type: "spring",
              stiffness: 300,
              damping: 19,
            }}
          />
        );
      })}
      {done && <span className="sr-only">timelapse complete</span>}
    </div>
  );
}
