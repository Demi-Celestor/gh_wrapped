"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { WrappedData } from "@/types/wrapped";
import Donut from "@/components/ui/Donut";

const ACCENT = "#3fb950"; // green (round 2)
const OTHER_COLOR = "#8b949e";

/** Scene 7 — Language DNA. "You are 61% TypeScript, 22% Python, 9% Whatever-That-Was." */
export default function Scene07LanguageDNA({ data }: { data: WrappedData }) {
  const reduced = useReducedMotion();

  if (data.languages.length === 0) {
    return (
      <div className="relative flex h-full w-full items-center justify-center px-6">
        <p className="max-w-sm text-center text-sm leading-relaxed text-muted">
          Your languages: a mystery even to us. (All your {data.year} pushes live
          in repos you don&apos;t own. Legendary mercenary energy.)
        </p>
      </div>
    );
  }

  const top = data.languages.slice(0, 3);
  const otherPct = Math.max(0, 100 - data.languages.reduce((a, l) => a + l.pct, 0));

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-y-auto px-6 py-8">
      <div className="flex w-full max-w-md flex-col items-center text-center">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted">
          your language DNA
        </p>

        <div className="mt-6">
          <Donut languages={data.languages} size={190} thickness={30} />
        </div>

        <h1 className="mt-7 font-display text-[clamp(1.25rem,5vw,1.9rem)] font-bold leading-snug tracking-tight">
          You are{" "}
          {top.map((l, i) => (
            <span key={l.name}>
              {i > 0 && ", "}
              <span style={{ color: l.color }}>
                {l.pct}% {l.name}
              </span>
            </span>
          ))}
          {otherPct > 0 && (
            <span style={{ color: OTHER_COLOR }}>
              , {otherPct}% Whatever-That-Was
            </span>
          )}
          .
        </h1>

        <div className="mt-6 flex w-full flex-col gap-1.5">
          {data.languages.map((l, i) => (
            <motion.div
              key={l.name}
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={
                reduced ? { duration: 0 } : { delay: 0.3 + i * 0.12, duration: 0.35 }
              }
              className="flex items-center justify-between rounded-lg border border-edge bg-panel/70 px-3 py-2"
            >
              <span className="flex items-center gap-2 font-mono text-sm text-muted">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: l.color }}
                  aria-hidden
                />
                {l.name}
              </span>
              <span className="font-display text-sm font-semibold tabular-nums">
                {l.pct}%
              </span>
            </motion.div>
          ))}
        </div>

        <p className="mt-4 font-mono text-[10px] leading-relaxed text-dim">
          bytes across your {data.year} most-pushed repos · official GitHub
          colors only
        </p>
      </div>
    </div>
  );
}
