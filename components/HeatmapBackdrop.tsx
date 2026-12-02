"use client";

import { useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";

/**
 * A visible, GitHub-inspired activity canvas for the landing page.
 * The grid is deliberately brightest around the edges and softened behind
 * the main content so the page feels alive without reducing text contrast.
 */
export default function HeatmapBackdrop() {
  const reduced = useReducedMotion();

  const cells = useMemo(() => {
    let seed = 2026;
    const rand = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };

    return Array.from({ length: 52 * 7 }, (_, index) => {
      const roll = rand();
      const level = roll < 0.34 ? 0 : roll < 0.55 ? 1 : roll < 0.75 ? 2 : roll < 0.91 ? 3 : 4;
      return { index, level, delay: rand() * 3.2, pulse: 5 + rand() * 7 };
    });
  }, []);

  const fills = [
    "rgba(255,255,255,0.035)",
    "rgba(63,185,80,0.15)",
    "rgba(63,185,80,0.23)",
    "rgba(63,185,80,0.34)",
    "rgba(80,220,125,0.48)",
  ];

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      {/* Atmospheric colour: GitHub green, electric violet and a hint of blue. */}
      <div className="absolute inset-0 bg-[#0b1018]" />
      <motion.div
        className="absolute -left-48 -top-56 h-[34rem] w-[34rem] rounded-full blur-[110px]"
        style={{ background: "radial-gradient(circle, rgba(88,166,255,0.17), transparent 68%)" }}
        animate={reduced ? undefined : { x: [0, 34, 0], y: [0, 22, 0], opacity: [0.58, 0.82, 0.58] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -bottom-64 -right-44 h-[42rem] w-[42rem] rounded-full blur-[125px]"
        style={{ background: "radial-gradient(circle, rgba(63,185,80,0.15), transparent 68%)" }}
        animate={reduced ? undefined : { x: [0, -36, 0], y: [0, -24, 0], opacity: [0.5, 0.78, 0.5] }}
        transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute left-[42%] top-[18%] h-[28rem] w-[28rem] rounded-full blur-[120px]"
        style={{ background: "radial-gradient(circle, rgba(163,113,247,0.12), transparent 70%)" }}
        animate={reduced ? undefined : { scale: [0.92, 1.08, 0.92], opacity: [0.35, 0.62, 0.35] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Contribution grid. A soft centre veil protects headline/form readability. */}
      <div
        className="absolute inset-0"
        style={{
          opacity: 0.72,
          maskImage: "radial-gradient(ellipse 92% 88% at 50% 48%, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.66) 58%, #000 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 92% 88% at 50% 48%, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.66) 58%, #000 100%)",
        }}
      >
        <div
          className="grid h-full w-full gap-[3px] p-3 sm:gap-1 sm:p-5"
          style={{
            gridTemplateColumns: "repeat(52, minmax(0, 1fr))",
            gridTemplateRows: "repeat(7, minmax(0, 1fr))",
          }}
        >
          {cells.map(({ index, level, delay, pulse }) => (
            <motion.span
              key={index}
              className="rounded-[2px] sm:rounded-[3px]"
              style={{
                background: fills[level],
                boxShadow: level >= 3 ? `0 0 12px ${level === 4 ? "rgba(80,220,125,0.20)" : "rgba(63,185,80,0.13)"}` : "none",
              }}
              initial={reduced ? false : { opacity: 0.12, scale: 0.78 }}
              animate={reduced ? undefined : {
                opacity: level === 0 ? [0.38, 0.5, 0.38] : [0.46, 0.95, 0.62, 0.46],
                scale: [0.9, 1, 1, 0.9],
                filter: level >= 3 ? ["brightness(0.9)", "brightness(1.3)", "brightness(0.95)"] : "brightness(1)",
              }}
              transition={{
                duration: pulse,
                delay,
                repeat: Infinity,
                repeatType: "mirror",
                ease: "easeInOut",
              }}
            />
          ))}
        </div>
      </div>

      {/* Fine vignette keeps the centre calm while leaving the activity visible. */}
      <div
        className="absolute inset-0"
        style={{
          background: "radial-gradient(ellipse 76% 72% at 50% 46%, rgba(11,16,24,0.04) 0%, rgba(11,16,24,0.18) 68%, rgba(11,16,24,0.34) 100%)",
        }}
      />
    </div>
  );
}
