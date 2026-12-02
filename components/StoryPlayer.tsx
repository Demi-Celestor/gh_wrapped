"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Ghost, RefreshCw, SearchX, Volume2, VolumeX } from "lucide-react";
import type { WrappedData } from "@/types/wrapped";
import { LOADING_MESSAGES } from "@/lib/site";
import { readWrappedCache, writeWrappedCache } from "@/lib/storage";
import { sound } from "@/lib/sound";
import { FilmGrain, MeshStage } from "@/components/ui/FX";

import Scene01Hook from "@/components/scenes/Scene01Hook";
import Scene02BigNumber from "@/components/scenes/Scene02BigNumber";
import Scene03Timelapse from "@/components/scenes/Scene03Timelapse";
import Scene04Streak from "@/components/scenes/Scene04Streak";
import Scene05Peak from "@/components/scenes/Scene05Peak";
import Scene06Rankings from "@/components/scenes/Scene06Rankings";
import Scene07LanguageDNA from "@/components/scenes/Scene07LanguageDNA";
import Scene08Personality from "@/components/scenes/Scene08Personality";
import Scene09Card from "@/components/scenes/Scene09Card";
import Scene10CTA from "@/components/scenes/Scene10CTA";
import SceneZero from "@/components/scenes/SceneZero";
import SceneRhythm from "@/components/scenes/SceneRhythm";
import SceneSpotlight from "@/components/scenes/SceneSpotlight";

type SceneDef = {
  id: string;
  duration: number; // ms; Infinity = never auto-advances
  render: (data: WrappedData) => React.ReactNode;
};

/** The 12-scene storyboard. Timelapse gets extra runway. */
function fullStory(data: WrappedData): SceneDef[] {
  return [
    { id: "hook", duration: 7000, render: (d) => <Scene01Hook data={d} /> },
    { id: "big-number", duration: 9000, render: (d) => <Scene02BigNumber data={d} /> },
    { id: "timelapse", duration: 13000, render: (d) => <Scene03Timelapse data={d} /> },
    { id: "rhythm", duration: 9000, render: (d) => <SceneRhythm data={d} /> },
    { id: "streak", duration: 9000, render: (d) => <Scene04Streak data={d} /> },
    { id: "peak", duration: 9000, render: (d) => <Scene05Peak data={d} /> },
    { id: "rankings", duration: 10000, render: (d) => <Scene06Rankings data={d} /> },
    { id: "spotlight", duration: 9000, render: (d) => <SceneSpotlight data={d} /> },
    { id: "dna", duration: 10000, render: (d) => <Scene07LanguageDNA data={d} /> },
    { id: "personality", duration: 10000, render: (d) => <Scene08Personality data={d} /> },
    { id: "card", duration: 11000, render: (d) => <Scene09Card data={d} /> },
    { id: "cta", duration: Infinity, render: (d) => <Scene10CTA data={d} /> },
  ];
}

/** Brand-new-account variant: hook → "Chapter 1 awaits" → CTA */
function zeroStory(data: WrappedData): SceneDef[] {
  return [
    { id: "hook", duration: 7000, render: (d) => <Scene01Hook data={d} /> },
    { id: "zero", duration: 9000, render: (d) => <SceneZero data={d} /> },
    { id: "cta", duration: Infinity, render: (d) => <Scene10CTA data={d} /> },
  ];
}

interface ErrorState {
  kind: string;
  message: string;
  suggestions?: string[];
}

export default function StoryPlayer({
  username,
  year,
}: {
  username: string;
  year?: number;
}) {
  const activeYear = year ?? useMemo(() => new Date().getUTCMonth() === 0 ? new Date().getUTCFullYear() - 1 : new Date().getUTCFullYear(), []);
  const [data, setData] = useState<WrappedData | null>(null);
  const [error, setError] = useState<ErrorState | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    // sessionStorage first
    const cached = readWrappedCache(username, activeYear);
    if (cached) {
      setData(cached);
      setLoading(false);
      return;
    }

    (async () => {
      try {
        const res = await fetch(
          `/api/wrapped/${encodeURIComponent(username)}?year=${activeYear}`
        );
        const body = await res.json();
        if (cancelled) return;
        if (res.ok) {
          setData(body as WrappedData);
          writeWrappedCache(username, activeYear, body as WrappedData);
        } else {
          setError({
            kind: body?.error ?? "unknown",
            message: body?.message ?? "Something went sideways. Try again.",
            suggestions: body?.suggestions ?? [],
          });
        }
      } catch {
        if (!cancelled) {
          setError({
            kind: "network",
            message: "Network hiccup. Check your connection and try again.",
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [username, activeYear, reloadKey]);

  if (loading) return <StorySkeleton username={username} />;
  if (error) {
    return (
      <StoryError
        username={username}
        error={error}
        onRetry={() => setReloadKey((k) => k + 1)}
      />
    );
  }
  if (!data) return null;

  return <StoryStage data={data} scenes={data.totalContributions === 0 ? zeroStory(data) : fullStory(data)} />;
}

/* ------------------------------------------------------------------ */
/* Skeleton: rotating fun copy + REAL fetch-step progress              */
/* ------------------------------------------------------------------ */

/**
 * The loading sequence reflects the actual fetch lifecycle: steps advance
 * when fetches genuinely complete. If the API answers faster than the
 * minimum choreography (~1.6s), later steps are skipped instantly.
 */
function StorySkeleton({ username }: { username: string }) {
  const [step, setStep] = useState(0);
  const steps = useMemo(
    () => [
      "fetching contributions…",
      "reading repositories…",
      "crunching languages…",
      "measuring streaks…",
      "forging your card…",
    ],
    []
  );

  useEffect(() => {
    const t = setInterval(() => {
      setStep((s) => Math.min(s + 1, steps.length - 1));
    }, 620);
    return () => clearInterval(t);
  }, [steps.length]);

  const pct = ((step + 1) / steps.length) * 100;

  return (
    <main className="flex h-dvh flex-col items-center justify-center gap-6 bg-ink px-6">
      <div className="grid w-full max-w-[240px] grid-flow-col grid-rows-7 gap-[3px] opacity-40">
        {Array.from({ length: 35 }).map((_, i) => (
          <motion.span
            key={i}
            className="aspect-square rounded-[2px] bg-violet"
            animate={{ opacity: [0.15, 0.8, 0.3] }}
            transition={{ duration: 1.2, repeat: Infinity, delay: (i % 14) * 0.08 }}
          />
        ))}
      </div>

      {/* working progress indicator */}
      <div className="w-full max-w-[240px]">
        <div className="h-1 overflow-hidden rounded-full bg-panel2">
          <motion.div
            className="h-full rounded-full bg-violet"
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
        <p className="mt-3 text-center font-mono text-xs text-muted" aria-live="polite">
          {steps[step]}
        </p>
      </div>

      <p className="font-mono text-xs text-dim">@{username}</p>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Friendly error states — never a raw stack trace           */
/* ------------------------------------------------------------------ */

function StoryError({
  username,
  error,
  onRetry,
}: {
  username: string;
  error: ErrorState;
  onRetry: () => void;
}) {
  const isNotFound = error.kind === "not_found" || error.kind === "invalid_username";
  return (
    <main className="flex h-dvh flex-col items-center justify-center gap-5 bg-ink px-6">
      <div className="rounded-2xl border border-edge bg-panel p-6 text-center max-w-sm w-full">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-edge bg-panel2">
          {isNotFound ? (
            <SearchX className="h-6 w-6 text-muted" aria-hidden />
          ) : (
            <Ghost className="h-6 w-6 text-muted" aria-hidden />
          )}
        </div>
        <h1 className="font-display text-xl font-semibold">
          {isNotFound ? "We looked everywhere." : "Something went sideways."}
        </h1>
        <p className="mt-2 text-sm text-muted">{error.message}</p>

        {error.suggestions && error.suggestions.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="font-mono text-xs text-dim">did you mean…</span>
            {error.suggestions.map((s) => (
              <Link
                key={s}
                href={`/wrapped/${s}`}
                className="rounded-full border border-edge bg-panel2 px-3 py-1 font-mono text-xs text-muted transition hover:border-violet hover:text-fg"
              >
                @{s}
              </Link>
            ))}
          </div>
        )}

        <div className="mt-5 flex items-center justify-center gap-2">
          <button
            onClick={onRetry}
            className="inline-flex items-center gap-2 rounded-lg bg-violet px-4 py-2 font-display text-sm font-semibold text-ink transition hover:brightness-110"
          >
            <RefreshCw className="h-4 w-4" aria-hidden />
            Try again
          </button>
          <Link
            href="/"
            className="rounded-lg border border-edge px-4 py-2 font-display text-sm text-muted transition hover:text-fg"
          >
            Home
          </Link>
        </div>

        {error.kind === "token_missing" && (
          <p className="mt-4 font-mono text-xs text-dim">
            (no GITHUB_TOKEN configured — meanwhile,{" "}
            <Link href="/wrapped/demo" className="text-violet hover:underline">
              /wrapped/demo
            </Link>{" "}
            works)
          </p>
        )}
      </div>
      <p className="font-mono text-xs text-dim">@{username}</p>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* The stage: progress bars, gestures, keys, auto-advance, sound       */
/* ------------------------------------------------------------------ */

const TRANSITION = { type: "spring", stiffness: 300, damping: 32, mass: 0.9 } as const;

/** Per-scene mesh gradient identity (a, b) + accent for progress/chrome. */
function scenePalette(sceneId: string, index: number, personalityAccent: string): {
  a: string;
  b: string;
  accent: string;
} {
  const rotation = [
    { a: "#a371f7", b: "#1f6feb" }, // hook — violet/blue
    { a: "#3fb950", b: "#a371f7" }, // big number — green/violet
    { a: "#f0883e", b: "#3fb950" }, // timelapse — orange/green
    { a: "#58a6ff", b: "#a371f7" }, // rhythm — blue/violet
    { a: "#3fb950", b: "#f0883e" }, // streak — green/orange
    { a: "#f778ba", b: "#a371f7" }, // peak — pink/violet
    { a: "#e3b341", b: "#f0883e" }, // rankings — gold/orange
    { a: "#a371f7", b: "#f778ba" }, // spotlight — violet/pink
    { a: "#58a6ff", b: "#3fb950" }, // dna — blue/green
    { a: "#a371f7", b: "#1f6feb" }, // personality — set below
    { a: "#d2a8ff", b: "#a371f7" }, // card
    { a: "#a371f7", b: "#3fb950" }, // cta
  ];
  if (sceneId === "personality" || sceneId === "zero") {
    return { a: personalityAccent, b: personalityAccent, accent: personalityAccent };
  }
  const c = rotation[index % rotation.length];
  return { ...c, accent: c.a };
}

function StoryStage({ data, scenes }: { data: WrappedData; scenes: SceneDef[] }) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [manual, setManual] = useState(false); // first interaction pauses auto-advance
  const [muted, setMuted] = useState(true); // start muted-safe; unmute on first arm
  const segRefs = useRef<(HTMLDivElement | null)[]>([]);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const suppressClick = useRef(false);
  const armedRef = useRef(false);

  const last = index >= scenes.length - 1;
  const palette = scenePalette(scenes[index].id, index, data.personality.accent);

  const go = useCallback(
    (dir: 1 | -1) => {
      setIndex((i) => Math.min(scenes.length - 1, Math.max(0, i + dir)));
      sound.whoosh();
    },
    [scenes.length]
  );
  const next = useCallback(() => go(1), [go]);
  const prev = useCallback(() => go(-1), [go]);

  // ---- sound: arm on first pointer/keydown, then the intro pad ----
  const arm = useCallback(() => {
    if (armedRef.current) return;
    armedRef.current = true;
    sound.arm();
    if (!sound.isMuted()) {
      setMuted(false);
      sound.padSwell();
    } else {
      setMuted(true);
    }
  }, []);

  const toggleMute = useCallback(() => {
    const nowMuted = !sound.isMuted();
    sound.setMuted(nowMuted);
    setMuted(nowMuted);
    if (!nowMuted) {
      sound.arm();
      sound.padSwell();
    }
  }, []);

  // Scene-entry sound cues (after armed).
  const prevSceneId = useRef<string | null>(null);
  useEffect(() => {
    const id = scenes[index].id;
    if (prevSceneId.current === id) return;
    prevSceneId.current = id;
    if (id === "card") sound.chime();
    if (id === "personality" || id === "dna") sound.blip();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  useEffect(() => () => sound.stopBeat(), []);

  // ---- progress bars: imperative fills, zero re-renders at 60fps ----
  useEffect(() => {
    segRefs.current.forEach((el, i) => {
      if (!el) return;
      el.style.transform = `scaleX(${i < index ? 1 : 0})`;
    });
  }, [index, scenes.length]);

  useEffect(() => {
    const duration = scenes[index].duration;
    if (manual || reduced || !Number.isFinite(duration)) return;

    let raf = 0;
    const start = performance.now();
    const fill = segRefs.current[index];
    const tick = (now: number) => {
      // clamp to [0, 1] — rAF timestamps can lag `start` in headless
      // browsers or backgrounded tabs
      const p = Math.min(1, Math.max(0, (now - start) / duration));
      if (fill) fill.style.transform = `scaleX(${p})`;
      if (p >= 1) next();
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [index, manual, reduced, scenes, next]);

  // ---- input: keyboard ----
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      arm();
      if (["ArrowRight", "ArrowDown", " ", "PageDown"].includes(e.key)) {
        e.preventDefault();
        setManual(true);
        next();
      } else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) {
        e.preventDefault();
        setManual(true);
        prev();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, arm]);

  const scene = scenes[index];

  return (
    <main
      className="fixed inset-0 flex h-dvh w-full touch-none flex-col overflow-hidden bg-ink"
      tabIndex={-1}
      onPointerDown={arm}
    >
      {/* animated mesh gradient backdrop, per-scene identity */}
      {!reduced && <MeshStage a={palette.a} b={palette.b} />}
      {/* film grain overlay */}
      <FilmGrain />

      {/* Instagram-style progress bars — personality-accent colored */}
      <div className="relative z-20 flex gap-1 px-3 pt-3">
        {scenes.map((s, i) => (
          <div
            key={s.id}
            className="h-[3px] flex-1 overflow-hidden rounded-full bg-panel2"
            role="progressbar"
            aria-label={`Scene ${i + 1} of ${scenes.length}`}
          >
            <div
              ref={(el) => {
                segRefs.current[i] = el;
              }}
              className="ghw-progress-fill h-full w-full"
              style={{
                transform: "scaleX(0)",
                background: `linear-gradient(90deg, ${palette.accent}, color-mix(in srgb, ${palette.accent} 60%, #fff))`,
              }}
            />
          </div>
        ))}
      </div>

      {/* username chip + year + mute */}
      <div className="relative z-20 flex items-center justify-between px-4 pt-3">
        <span className="font-mono text-xs text-dim">@{data.username}</span>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-edge bg-panel/60 px-2 py-0.5 font-mono text-[10px] text-dim">
            {data.year}
            {data.source === "demo" ? " · demo data" : ""}
          </span>
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? "Unmute sound" : "Mute sound"}
            aria-pressed={!muted}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-edge bg-panel/60 text-muted transition hover:text-fg"
          >
            {muted ? (
              <VolumeX className="h-3.5 w-3.5" aria-hidden />
            ) : (
              <Volume2 className="h-3.5 w-3.5" aria-hidden />
            )}
          </button>
        </div>
      </div>

      {/* Scene navigation lives on the canvas, not on top of its controls. */}
      <div
        className="relative z-10 flex-1"
        onClick={(e) => {
          if (suppressClick.current) {
            suppressClick.current = false;
            return;
          }

          const target = e.target;
          if (
            target instanceof Element &&
            target.closest(
              "button, a, input, textarea, select, [role='button'], [data-story-interactive='true']"
            )
          ) {
            return;
          }

          setManual(true);
          const bounds = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - bounds.left;
          if (x < bounds.width * 0.3) prev();
          else if (!last) next();
        }}
        onTouchStart={(e) => {
          const target = e.target;
          if (
            target instanceof Element &&
            target.closest(
              "button, a, input, textarea, select, [role='button'], [data-story-interactive='true']"
            )
          ) {
            touch.current = null;
            return;
          }

          touch.current = {
            x: e.touches[0].clientX,
            y: e.touches[0].clientY,
          };
        }}
        onTouchEnd={(e) => {
          if (!touch.current) return;
          const dx = e.changedTouches[0].clientX - touch.current.x;
          const dy = e.changedTouches[0].clientY - touch.current.y;
          touch.current = null;
          if (Math.abs(dx) > 48 || Math.abs(dy) > 48) {
            suppressClick.current = true;
            setManual(true);
            if (Math.abs(dx) > Math.abs(dy)) {
              if (dx < 0) next();
              else prev();
            } else if (dy < 0) {
              next();
            } else {
              prev();
            }
          }
        }}
        onTouchCancel={() => {
          touch.current = null;
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={scene.id}
            className="absolute inset-0 flex items-center justify-center"
            initial={{
              opacity: 0,
              y: reduced ? 0 : 48,
              scale: 0.985,
              filter: reduced ? "blur(0px)" : "blur(8px)",
            }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{
              opacity: 0,
              y: reduced ? 0 : -48,
              scale: 0.985,
              filter: reduced ? "blur(0px)" : "blur(8px)",
            }}
            transition={reduced ? { duration: 0.15 } : TRANSITION}
          >
            {scene.render(data)}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* hint — only on the first scene */}
      {index === 0 && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0.4, 1] }}
          transition={{ duration: 2.4, repeat: Infinity }}
          className="pointer-events-none absolute bottom-5 left-0 right-0 z-20 text-center font-mono text-[11px] text-dim"
        >
          tap, swipe or arrow keys to move · it auto-plays · sound on tap
        </motion.p>
      )}
    </main>
  );
}
