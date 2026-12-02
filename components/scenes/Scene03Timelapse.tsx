"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Activity, Flame, Sparkles, Zap } from "lucide-react";
import type { WrappedData } from "@/types/wrapped";
import Timelapse from "@/components/ui/Timelapse";

const ACCENT = "#f0883e";
const GOLD = "#e3b341";
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const SHORT_MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

type MonthStats = {
  contributions: number;
  activeDays: number;
  peakCount: number;
  peakDate: string | null;
};

function dateLabel(value: string | null): string {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00Z`);
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" }).format(date);
}

export default function Scene03Timelapse({ data }: { data: WrappedData }) {
  const reduced = useReducedMotion();
  const inYearDays = useMemo(
    () => data.calendar.filter((day) => Number(day.date.slice(0, 4)) === data.year),
    [data.calendar, data.year]
  );
  const monthlyStats = useMemo<MonthStats[]>(() => {
    const stats: MonthStats[] = Array.from({ length: 12 }, () => ({
      contributions: 0,
      activeDays: 0,
      peakCount: 0,
      peakDate: null,
    }));

    for (const day of inYearDays) {
      const monthIndex = Number(day.date.slice(5, 7)) - 1;
      if (monthIndex < 0 || monthIndex > 11) continue;
      const bucket = stats[monthIndex];
      bucket.contributions += day.count;
      if (day.count > 0) bucket.activeDays += 1;
      if (day.count > bucket.peakCount) {
        bucket.peakCount = day.count;
        bucket.peakDate = day.date;
      }
    }
    return stats;
  }, [inYearDays]);

  const firstMonth = inYearDays.length > 0 ? Number(inYearDays[0].date.slice(5, 7)) - 1 : 0;
  const [month, setMonth] = useState(firstMonth);
  const activeMonth = Math.max(0, Math.min(11, month));
  const stats = monthlyStats[activeMonth] ?? monthlyStats[0];
  const share = data.totalContributions > 0
    ? (stats.contributions / data.totalContributions) * 100
    : 0;
  const busiest = activeMonth === data.busiestMonth && stats.contributions > 0;
  const maxMonth = Math.max(...monthlyStats.map((item) => item.contributions), 1);

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-y-auto px-4 py-3 sm:px-5 sm:py-4">
      <div className="flex w-full max-w-[500px] flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: reduced ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-3 flex items-center gap-2"
        >
          <Sparkles className="h-3.5 w-3.5 text-orange-300" aria-hidden />
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted">
            your year, day by day
          </p>
        </motion.div>

        {/* A live monthly readout fills the detail panel throughout the reveal. */}
        <div className="mb-3 w-full overflow-hidden rounded-2xl border border-orange-300/20 bg-[linear-gradient(125deg,rgba(240,136,62,0.13),rgba(22,27,34,0.92)_48%,rgba(163,113,247,0.10))] px-4 py-3 shadow-[0_12px_36px_rgba(0,0,0,0.24)]">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <motion.span
                key={`month-icon-${activeMonth}`}
                initial={{ opacity: 0, scale: 0.7, rotate: -15 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ duration: reduced ? 0 : 0.25, type: "spring", stiffness: 280, damping: 18 }}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10"
                style={{ color: busiest ? GOLD : ACCENT, background: busiest ? `${GOLD}18` : `${ACCENT}18` }}
              >
                {busiest ? <Flame className="h-4 w-4" /> : <Activity className="h-4 w-4" />}
              </motion.span>
              <div className="min-w-0 text-left">
                <div className="flex flex-wrap items-center gap-2">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.h2
                      key={`month-name-${activeMonth}`}
                      initial={{ opacity: 0, y: reduced ? 0 : 7 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: reduced ? 0 : -5 }}
                      transition={{ duration: reduced ? 0 : 0.18 }}
                      className="font-display text-lg font-bold leading-tight"
                      style={{ color: busiest ? GOLD : "#f0f6fc" }}
                    >
                      {MONTHS[activeMonth]}
                    </motion.h2>
                  </AnimatePresence>
                  {busiest && (
                    <span className="rounded-full border border-yellow-300/30 bg-yellow-300/10 px-2 py-0.5 font-mono text-[8px] uppercase tracking-wider text-yellow-200">
                      peak month
                    </span>
                  )}
                </div>
                <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-dim">
                  {`month ${String(activeMonth + 1).padStart(2, "0")} of 12`}
                </p>
              </div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`monthly-count-${activeMonth}`}
                initial={{ opacity: 0, y: reduced ? 0 : 7, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: reduced ? 0 : -5 }}
                transition={{ duration: reduced ? 0 : 0.18 }}
                className="shrink-0 text-right"
              >
                <div className="font-display text-2xl font-extrabold leading-none tabular-nums" style={{ color: busiest ? GOLD : ACCENT }}>
                  {stats.contributions.toLocaleString("en-US")}
                </div>
                <div className="mt-1 font-mono text-[8px] uppercase tracking-[0.14em] text-muted">contributions</div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/10 pt-2.5">
            <div className="min-w-0">
              <div className="font-mono text-[8px] uppercase tracking-[0.12em] text-dim">active days</div>
              <div className="mt-0.5 font-display text-sm font-bold tabular-nums text-fg">{stats.activeDays}</div>
            </div>
            <div className="min-w-0">
              <div className="font-mono text-[8px] uppercase tracking-[0.12em] text-dim">top day</div>
              <div className="mt-0.5 truncate font-display text-sm font-bold tabular-nums text-fg">{dateLabel(stats.peakDate)}</div>
            </div>
            <div className="min-w-0 text-right">
              <div className="font-mono text-[8px] uppercase tracking-[0.12em] text-dim">year share</div>
              <div className="mt-0.5 font-display text-sm font-bold tabular-nums text-fg">{share.toFixed(1)}%</div>
            </div>
          </div>
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-black/35">
            <motion.div
              className="h-full rounded-full"
              initial={false}
              animate={{ width: `${Math.min(100, share)}%` }}
              transition={{ duration: reduced ? 0 : 0.28, ease: "easeOut" }}
              style={{ background: busiest ? `linear-gradient(90deg, ${ACCENT}, ${GOLD})` : `linear-gradient(90deg, #d66d36, ${ACCENT})`, boxShadow: `0 0 12px ${ACCENT}66` }}
            />
          </div>
        </div>

        {/* The monthly chapters now live inside the activity panel, filling its lower space. */}
        <div className="w-full rounded-2xl border border-edge bg-panel/75 p-3 shadow-[0_16px_50px_rgba(0,0,0,0.22)] sm:p-4">
          <div className="mb-2 flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.16em] text-dim">
            <span>contribution activity</span>
            <span className="flex items-center gap-1.5"><Zap className="h-3 w-3 text-green-400" /> {data.year}</span>
          </div>
          <Timelapse
            calendar={data.calendar}
            mode="full"
            onMonthChange={setMonth}
            activeMonth={activeMonth}
            year={data.year}
            className="w-full"
          />

          <div className="mt-4 border-t border-white/10 pt-3">
            <div className="mb-2 flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.16em] text-dim">
              <span>year in twelve chapters</span>
              <span>{String(activeMonth + 1).padStart(2, "0")} / 12</span>
            </div>
            <div className="grid grid-cols-12 items-end gap-1.5">
              {monthlyStats.map((item, index) => {
                const selected = index === activeMonth;
                const height = Math.max(5, (item.contributions / maxMonth) * 30);
                return (
                  <div key={SHORT_MONTHS[index]} className="flex min-w-0 flex-col items-center gap-1.5">
                    <div className="flex h-9 w-full items-end justify-center rounded-md bg-white/[0.025]">
                      <motion.span
                        className="w-full max-w-[16px] rounded-t-[3px]"
                        initial={false}
                        animate={{ height, opacity: selected ? 1 : index < activeMonth ? 0.62 : 0.28, backgroundColor: selected ? ACCENT : "#687386" }}
                        transition={{ duration: reduced ? 0 : 0.22, ease: "easeOut" }}
                      />
                    </div>
                    <span className="font-mono text-[7px] leading-none" style={{ color: selected ? ACCENT : "#7d8590" }}>{SHORT_MONTHS[index]}</span>
                  </div>
                );
              })}
            </div>
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduced ? 0 : 0.45, duration: 0.4 }}
              className="mt-3 text-center font-mono text-[10px] text-muted"
            >
              <span className="font-semibold" style={{ color: ACCENT }}>{inYearDays.length}</span> days recorded · <span className="font-semibold text-fg">{data.totalContributions.toLocaleString("en-US")}</span> contributions in {data.year}
            </motion.p>
          </div>
        </div>
      </div>
    </div>
  );
}
