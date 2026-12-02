"use client";

import { useCallback } from "react";
import { sound } from "@/lib/sound";

/**
 * Shared cinematic FX: tap ripple, confetti burst, mesh + grain layers.
 * All are pure CSS animations (GPU-cheap, capped cost on low-end devices)
 * and no-ops under prefers-reduced-motion via the globals.css media query.
 */

/** Attach to any button/host to get a material-style tap ripple + tick. */
export function spawnRipple(e: React.PointerEvent<HTMLElement>): void {
  const host = e.currentTarget;
  const rect = host.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const span = document.createElement("span");
  span.className = "ghw-ripple";
  span.style.width = span.style.height = `${size}px`;
  span.style.left = `${e.clientX - rect.left - size / 2}px`;
  span.style.top = `${e.clientY - rect.top - size / 2}px`;
  host.appendChild(span);
  setTimeout(() => span.remove(), 550);
  sound.tap();
}

/**
 * Confetti burst — appends ~80 pieces to a container, colored from the
 * palette, removed after they land. Returns a cleanup fn.
 */
export function confettiBurst(container: HTMLElement, palette: string[]): () => void {
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return () => undefined;

  const pieces: HTMLSpanElement[] = [];
  const COUNT = 80;
  for (let i = 0; i < COUNT; i++) {
    const p = document.createElement("span");
    p.className = "ghw-confetti-piece";
    p.style.left = `${Math.random() * 100}%`;
    p.style.backgroundColor = palette[i % palette.length];
    p.style.animationDuration = `${2.2 + Math.random() * 1.8}s`;
    p.style.animationDelay = `${Math.random() * 0.5}s`;
    p.style.width = `${6 + Math.random() * 5}px`;
    p.style.height = `${10 + Math.random() * 8}px`;
    if (Math.random() < 0.3) p.style.borderRadius = "9999px"; // some rounds
    container.appendChild(p);
    pieces.push(p);
  }
  const timer = setTimeout(() => pieces.forEach((p) => p.remove()), 5000);
  return () => {
    clearTimeout(timer);
    pieces.forEach((p) => p.remove());
  };
}

/** <MeshStage accentA accentB /> — animated mesh gradient backdrop layer. */
export function MeshStage({
  a,
  b,
  className = "",
}: {
  a: string;
  b: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={`ghw-mesh ${className}`}
      style={{ ["--mesh-a" as string]: a, ["--mesh-b" as string]: b }}
    />
  );
}

/** <FilmGrain /> — the subtle animated grain overlay for story scenes. */
export function FilmGrain() {
  return <div aria-hidden className="ghw-grain" />;
}

/** Hook returning a ripple-enabling onPointerDown handler. */
export function useRipple() {
  return useCallback((e: React.PointerEvent<HTMLElement>) => spawnRipple(e), []);
}
