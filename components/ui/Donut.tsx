"use client";

import { motion } from "framer-motion";
import type { LanguageShare } from "@/types/wrapped";

/**
 * Animated donut for the Language DNA scene. Segments sweep in staggered;
 * colors are the languages' official GitHub colors. The remainder bucket
 * ("Whatever-That-Was") renders in muted gray.
 */

const OTHER_COLOR = "#8b949e";
const OTHER_LABEL = "Whatever-That-Was";

interface DonutProps {
  /** Top languages; the caller adds nothing — "other" is computed here. */
  languages: LanguageShare[];
  /** Label under the legend for the remainder bucket. */
  otherLabel?: string;
  size?: number;
  thickness?: number;
}

export default function Donut({
  languages,
  otherLabel = OTHER_LABEL,
  size = 200,
  thickness = 26,
}: DonutProps) {
  const topPct = languages.reduce((a, l) => a + l.pct, 0);
  const otherPct = Math.max(0, 100 - topPct);

  const segments = [
    ...languages.map((l) => ({ name: l.name, color: l.color, pct: l.pct })),
    ...(otherPct > 0 ? [{ name: otherLabel, color: OTHER_COLOR, pct: otherPct }] : []),
  ];

  // Convert to fractions and normalize against the SVG circumference.
  const R = 50 - thickness / 4; // viewBox 0 0 100 100, stroke centered
  const C = 2 * Math.PI * R;
  let acc = 0;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg
        viewBox="0 0 100 100"
        className="h-full w-full -rotate-90"
        role="img"
        aria-label={`Language distribution: ${segments
          .map((s) => `${s.name} ${s.pct}%`)
          .join(", ")}`}
      >
        <circle
          cx="50"
          cy="50"
          r={R}
          fill="none"
          stroke="#21262d"
          strokeWidth={thickness / 2}
        />
        {segments.map((seg, i) => {
          const start = acc;
          acc += seg.pct;
          const len = (seg.pct / 100) * C;
          return (
            <motion.circle
              key={seg.name}
              cx="50"
              cy="50"
              r={R}
              fill="none"
              stroke={seg.color}
              strokeWidth={thickness / 2}
              strokeLinecap="butt"
              strokeDasharray={`${len} ${C - len}`}
              initial={{ strokeDashoffset: -((start / 100) * C) - len }}
              animate={{ strokeDashoffset: -((start / 100) * C) }}
              transition={{
                delay: 0.15 + i * 0.22,
                duration: 0.7,
                ease: [0.16, 1, 0.3, 1],
              }}
            />
          );
        })}
      </svg>
    </div>
  );
}
