"use client";

import { useRef } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

type HomeEntranceProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
};

/** Soft, staggered arrival for the two main homepage columns. */
export function HomeEntrance({ children, className = "", delay = 0 }: HomeEntranceProps) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 20, filter: "blur(8px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={
        reduced
          ? { duration: 0 }
          : { duration: 0.78, delay, ease: [0.22, 1, 0.36, 1] }
      }
    >
      {children}
    </motion.div>
  );
}

type HomeSpotlightPanelProps = {
  children: ReactNode;
  className?: string;
};

/**
 * A glassy, cursor-aware surface for the tier showcase.
 * The light is decorative only and never intercepts pointer input.
 */
export function HomeSpotlightPanel({ children, className = "" }: HomeSpotlightPanelProps) {
  const reduced = useReducedMotion();
  const spotlightRef = useRef<HTMLDivElement>(null);

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (reduced || event.pointerType === "touch" || !spotlightRef.current) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;

    spotlightRef.current.style.background = `radial-gradient(440px circle at ${x}px ${y}px, rgba(163,113,247,0.19), transparent 68%)`;
    spotlightRef.current.style.opacity = "1";
  }

  function handlePointerLeave() {
    if (spotlightRef.current) spotlightRef.current.style.opacity = "0";
  }

  return (
    <motion.div
      className={className}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div
        ref={spotlightRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-500"
        style={{
          background:
            "radial-gradient(440px circle at 50% 40%, rgba(163,113,247,0.19), transparent 68%)",
        }}
      />

      <motion.div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-28 z-0 h-72 w-72 rounded-full bg-violet/10 blur-[85px]"
        animate={reduced ? undefined : {
          x: [0, 22, 0],
          y: [0, 16, 0],
          scale: [1, 0.94, 1],
          opacity: [0.35, 0.72, 0.35],
        }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 -left-20 z-0 h-64 w-64 rounded-full bg-ggreen/10 blur-[82px]"
        animate={reduced ? undefined : {
          x: [0, 26, 0],
          y: [0, -18, 0],
          scale: [0.95, 1.06, 0.95],
          opacity: [0.28, 0.58, 0.28],
        }}
        transition={{ duration: 17, repeat: Infinity, ease: "easeInOut", delay: 1.2 }}
      />

      <motion.span
        aria-hidden
        className="pointer-events-none absolute -left-1/3 top-0 z-0 h-px w-1/3 bg-gradient-to-r from-transparent via-violet/80 to-transparent"
        animate={reduced ? undefined : { x: ["0%", "430%"], opacity: [0, 0.85, 0] }}
        transition={{
          duration: 6.8,
          delay: 1.8,
          repeat: Infinity,
          repeatDelay: 4.5,
          ease: "easeInOut",
        }}
      />

      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}

type HomeTierCardProps = {
  href: string;
  ariaLabel: string;
  className: string;
  style?: CSSProperties;
  index: number;
  accent: string;
  children: ReactNode;
};

/** Gentle idle float, responsive 3D lift, and an occasional foil sweep. */
export function HomeTierCard({
  href,
  ariaLabel,
  className,
  style,
  index,
  accent,
  children,
}: HomeTierCardProps) {
  const reduced = useReducedMotion();

  return (
    <motion.a
      href={href}
      aria-label={ariaLabel}
      className={className}
      initial={reduced ? false : { opacity: 0, y: 16, scale: 0.97 }}
      animate={reduced ? undefined : { opacity: 1, y: [0, -2.5, 0] }}
      transition={
        reduced
          ? { duration: 0 }
          : {
              opacity: { duration: 0.62, delay: 0.24 + index * 0.075 },
              y: {
                duration: 5.6 + (index % 3) * 0.65,
                delay: 0.5 + index * 0.22,
                repeat: Infinity,
                repeatType: "mirror",
                ease: "easeInOut",
              },
            }
      }
      whileHover={
        reduced
          ? undefined
          : {
              y: -7,
              scale: 1.025,
              rotateX: index % 2 === 0 ? 2.5 : -2.5,
              rotateY: index % 2 === 0 ? -2 : 2,
              borderColor: `${accent}aa`,
              transition: { type: "spring", stiffness: 360, damping: 24 },
            }
      }
      whileTap={reduced ? undefined : { scale: 0.985 }}
      style={{
        ...style,
        transformPerspective: 900,
        transformStyle: "preserve-3d",
      }}
    >
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-y-[-35%] left-[-45%] z-0 w-[28%] rotate-[20deg] bg-gradient-to-r from-transparent via-white/[0.13] to-transparent"
        animate={reduced ? undefined : { x: ["0%", "520%"], opacity: [0, 0.7, 0] }}
        transition={{
          duration: 4.4,
          delay: 1.2 + index * 0.42,
          repeat: Infinity,
          repeatDelay: 8 + index * 0.75,
          ease: "easeInOut",
        }}
      />
      <span className="relative z-10 contents">{children}</span>
    </motion.a>
  );
}
