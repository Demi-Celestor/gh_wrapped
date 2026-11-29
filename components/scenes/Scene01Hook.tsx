"use client";

import { motion } from "framer-motion";
import type { WrappedData } from "@/types/wrapped";
import Timelapse from "@/components/ui/Timelapse";

const ACCENT = "#a371f7"; // electric violet

/** Scene 1 — The Hook. "Hi {name}." Letters stagger, avatar pops, their
 *  heatmap slowly assembling behind everything. */
export default function Scene01Hook({ data }: { data: WrappedData }) {
  const letters = Array.from(data.name);

  return (
    <div className="relative flex h-full w-full items-center justify-center px-6">
      {/* their heatmap, assembling dimly in the background */}
      <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.18] blur-[1px]">
        <Timelapse calendar={data.calendar} mode="ambient" className="w-[560px] max-w-none" />
      </div>

      <div className="relative flex flex-col items-center text-center">
        <motion.div
          initial={{ scale: 0, rotate: -12 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 16 }}
          className="rounded-full p-[3px]"
          style={{ background: `linear-gradient(135deg, ${ACCENT}, #30363d)` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={data.avatarUrl}
            alt={`${data.name}'s avatar`}
            width={96}
            height={96}
            className="h-24 w-24 rounded-full border-2 border-ink"
          />
        </motion.div>

        <p className="mt-7 font-mono text-sm text-muted">
          {data.year} in code,
        </p>

        <h1
          className="mt-1 font-display font-bold leading-[1.05] tracking-tight"
          style={{ fontSize: "clamp(2.2rem, 9vw, 4rem)" }}
          aria-label={`Hi ${data.name}`}
        >
          <span style={{ color: ACCENT }}>Hi </span>
          {letters.map((ch, i) => (
            <motion.span
              key={`${i}-${ch}`}
              className="inline-block"
              initial={{ y: "0.55em", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.35 + i * 0.045, type: "spring", stiffness: 380, damping: 24 }}
            >
              {ch === " " ? "\u00A0" : ch}
            </motion.span>
          ))}
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.35 + letters.length * 0.045 + 0.1, type: "spring", stiffness: 400, damping: 14 }}
            className="inline-block"
            style={{ color: ACCENT }}
          >
            .
          </motion.span>
        </h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 + letters.length * 0.03 }}
          className="mt-4 font-mono text-sm text-dim"
        >
          @{data.username} · let&apos;s see what happened
        </motion.p>
      </div>
    </div>
  );
}
