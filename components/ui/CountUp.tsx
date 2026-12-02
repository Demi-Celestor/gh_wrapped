"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { sound } from "@/lib/sound";

/**
 * rAF count-up with easeOutExpo + per-frame tick sound. Duration scales
 * with magnitude (600ms for small numbers, 2s for 10k+) and mega-accounts
 * never drag.
 */
function autoDuration(value: number): number {
  if (value <= 100) return 600;
  if (value <= 1_000) return 900;
  if (value <= 10_000) return 1_400;
  return 2_000;
}

function easeOutExpo(p: number): number {
  return p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
}

interface CountUpProps {
  value: number;
  duration?: number;
  className?: string;
  prefix?: string;
  suffix?: string;
  /** Play the procedural tick per frame (default true; muted users hear nothing). */
  ticks?: boolean;
  onComplete?: () => void;
}

export default function CountUp({
  value,
  duration,
  className,
  prefix = "",
  suffix = "",
  ticks = true,
  onComplete,
}: CountUpProps) {
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(value === 0 || reduced ? value : 0);
  const doneRef = useRef(false);

  useEffect(() => {
    if (reduced || value === 0) {
      setDisplay(value);
      if (!doneRef.current) {
        doneRef.current = true;
        onComplete?.();
      }
      return;
    }
    doneRef.current = false;
    setDisplay(0);

    const dur = duration ?? autoDuration(value);
    let raf = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      setDisplay(Math.round(easeOutExpo(p) * value));
      if (ticks) sound.tick();
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
        if (!doneRef.current) {
          doneRef.current = true;
          onComplete?.();
        }
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, duration, reduced]);

  return (
    <span className={className}>
      {prefix}
      {display.toLocaleString("en-US")}
      {suffix}
    </span>
  );
}
