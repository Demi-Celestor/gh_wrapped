"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { WrappedData } from "@/types/wrapped";
import Timelapse from "@/components/ui/Timelapse";

const ACCENT = "#f0883e"; // orange

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** Scene 3 — The Timelapse. The signature scene: the year lights up
 *  day-by-day in ~8s, months ticking at the bottom. People rewatch this one. */
export default function Scene03Timelapse({ data }: { data: WrappedData }) {
  const reduced = useReducedMotion();
  const [month, setMonth] = useState(0);
  const inYearDays = data.calendar.filter((d) => d.date.startsWith(String(data.year)));

  return (
    <div className="relative flex h-full w-full items-center justify-center px-4">
      <div className="flex w-full max-w-[440px] flex-col items-center">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted">
          your year, day by day
        </p>

        <Timelapse
          calendar={data.calendar}
          mode="full"
          onMonthChange={setMonth}
          className="mt-6 w-full"
        />

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="mt-6 text-center"
        >
          <div
            className="font-display text-2xl font-bold tracking-tight"
            style={{ color: ACCENT }}
            aria-live="off"
          >
            {MONTHS[month]}
          </div>
          <div className="mt-1 font-mono text-[11px] text-dim">
            {reduced ? `${data.year}, all at once` : "months ticking by"}
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduced ? 0 : 8.6, duration: 0.5 }}
          className="mt-5 text-center text-sm text-muted"
        >
          {inYearDays.length} days.{" "}
          <span style={{ color: ACCENT }} className="font-semibold">
            {data.totalContributions.toLocaleString("en-US")}
          </span>{" "}
          contributions.
        </motion.p>
      </div>
    </div>
  );
}
