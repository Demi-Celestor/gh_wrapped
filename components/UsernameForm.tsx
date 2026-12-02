"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Loader2 } from "lucide-react";
import type { WrappedData } from "@/types/wrapped";
import { defaultYear } from "@/lib/site";
import { readWrappedCache, writeWrappedCache } from "@/lib/storage";

type Suggestion = { username: string };

interface ApiError {
  error: string;
  message: string;
  suggestions?: string[];
}

/** Accepts "octocat", "@octocat", "https://github.com/octocat" and trims. */
function normalizeUsername(input: string): string {
  const raw = input.trim();
  const fromUrl = raw.match(/github\.com\/([a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9]))*)/);
  if (fromUrl) return fromUrl[1];
  return raw.replace(/^@/, "");
}

function isValid(u: string): boolean {
  return /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/.test(u);
}

/** Selectable years: current year + the four before it (Jan shows last year). */
function yearOptions(): number[] {
  const base = defaultYear();
  return [base, base - 1, base - 2, base - 3].filter((y) => y >= 2008);
}

/** The REAL fetch-step sequence — advanced by actual API progress. */
const FETCH_STEPS = [
  "fetching contributions…",
  "reading repositories…",
  "crunching languages…",
  "forging your card…",
] as const;

const FUN_MIN_MS = 1600; // the choreography gets at least this much runway

export default function UsernameForm() {
  const router = useRouter();
  const reduced = useReducedMotion();
  const [value, setValue] = useState("");
  const [year, setYear] = useState<number>(defaultYear());
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const cancelled = useRef(false);
  const prefetchRef = useRef<Map<string, boolean>>(new Map());

  // Advance the step copy while loading (skipped instantly when done).
  useEffect(() => {
    if (!loading) return;
    const t = setInterval(() => setStep((s) => Math.min(s + 1, FETCH_STEPS.length - 1)), 450);
    return () => clearInterval(t);
  }, [loading]);

  // Debounced prefetch: once typing settles 600ms, warm the API/cache for
  // the typed username so submit is instant. Failures are silent (the real
  // submit surfaces proper errors).
  useEffect(() => {
    const u = normalizeUsername(value);
    if (!isValid(u) || u.toLowerCase() === "demo") return;
    const key = `${u.toLowerCase()}:${year}`;
    if (prefetchRef.current.has(key)) return;
    const t = setTimeout(() => {
      if (readWrappedCache(u, year)) {
        prefetchRef.current.set(key, true);
        return;
      }
      prefetchRef.current.set(key, true);
      fetch(`/api/wrapped/${encodeURIComponent(u)}?year=${year}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data) writeWrappedCache(u, year, data as WrappedData);
        })
        .catch(() => {});
    }, 600);
    return () => clearTimeout(t);
  }, [value, year]);

  async function submit(username: string) {
    cancelled.current = false;
    setError(null);
    setSuggestions([]);
    setLoading(true);
    setStep(0);

    try {
      const [res] = await Promise.all([
        fetch(`/api/wrapped/${encodeURIComponent(username)}?year=${year}`),
        new Promise((r) => setTimeout(r, FUN_MIN_MS)), // let the fun finish
      ]);
      if (cancelled.current) return;

      if (res.ok) {
        // Warm the story page's sessionStorage so it renders instantly.
        try {
          const data = (await res.json()) as WrappedData;
          writeWrappedCache(username, year, data);
        } catch {
          /* cache miss is fine — the story fetches on its own */
        }
        router.push(`/wrapped/${username}?year=${year}`);
        return;
      }

      const body = (await res.json().catch(() => null)) as ApiError | null;
      // Map known backend codes to human messages; raw errors are a last resort.
      const friendly: Record<string, string> = {
        token_missing:
          "This instance isn't connected to GitHub yet — watch the demo story meanwhile.",
        token_rejected: "GitHub rejected this instance's token. The owner needs to fix it.",
        not_found: "No GitHub user with that name. Check the spelling?",
      };
      setError(
        (body?.error && friendly[body.error]) ||
          body?.message ||
          "Something went sideways. Try again."
      );
      if (body?.suggestions?.length) {
        setSuggestions(body.suggestions.map((s) => ({ username: s })));
      }
    } catch {
      if (!cancelled.current) setError("Network hiccup. Try again.");
    } finally {
      if (!cancelled.current) setLoading(false);
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    const u = normalizeUsername(value);
    if (!isValid(u)) {
      setError(
        "That doesn't look like a GitHub username — letters, numbers, hyphens."
      );
      setSuggestions([]);
      return;
    }
    void submit(u);
  }

  const pct = ((step + 1) / FETCH_STEPS.length) * 100;

  return (
    <div className="relative">
      <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="username" className="sr-only">
          Your GitHub username
        </label>
        <div className="group/username relative flex flex-1 gap-2 rounded-xl transition-shadow duration-300 focus-within:shadow-[0_0_0_3px_rgba(163,113,247,0.12)]">
          <input
            id="username"
            name="username"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={120}
            disabled={loading}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (error) setError(null);
              if (suggestions.length) setSuggestions([]);
            }}
            placeholder="your github username"
            className={`h-14 w-full flex-1 rounded-xl border bg-panel px-4 font-mono text-base text-fg placeholder:text-dim transition-[border-color,box-shadow] duration-200 hover:border-muted/70 focus:border-violet focus:outline-none focus:ring-2 focus:ring-violet/60 disabled:opacity-60 ${
              error ? "border-gred" : "border-edge"
            }`}
          />
          {/* year selector */}
          <label htmlFor="year" className="sr-only">
            Year to unwrap
          </label>
          <select
            id="year"
            value={year}
            disabled={loading}
            onChange={(e) => setYear(Number(e.target.value))}
            className="h-14 rounded-xl border border-edge bg-panel px-3 font-mono text-sm text-muted transition-colors duration-200 hover:border-violet/60 focus:border-violet focus:outline-none focus:ring-2 focus:ring-violet/60 disabled:opacity-60"
          >
            {yearOptions().map((y) => (
              <option key={y} value={y} className="bg-panel text-fg">
                {y}
              </option>
            ))}
          </select>
        </div>
        <div className="group/unwrap relative isolate sm:shrink-0">
          <motion.span
            aria-hidden
            className="pointer-events-none absolute -inset-1 -z-10 rounded-2xl bg-violet/55 blur-xl"
            animate={!loading && !reduced ? { opacity: [0.38, 0.68, 0.38], scale: [0.96, 1.04, 0.96] } : { opacity: 0.18, scale: 0.96 }}
            transition={{ duration: 3.6, repeat: loading || reduced ? 0 : Infinity, ease: "easeInOut" }}
          />
          <motion.button
            type="submit"
            disabled={loading}
            whileHover={!reduced && !loading ? { y: -2, scale: 1.015, boxShadow: "0 14px 42px rgba(163,113,247,0.34)" } : undefined}
            whileTap={!reduced && !loading ? { scale: 0.985 } : undefined}
            className="ghw-ripple-host relative inline-flex h-14 w-full items-center justify-center gap-2 overflow-hidden rounded-xl border border-white/20 bg-gradient-to-r from-[#b99aff] via-violet to-[#8d63ef] px-7 font-display text-base font-bold text-[#100b1c] shadow-[0_8px_28px_rgba(163,113,247,0.22),inset_0_1px_0_rgba(255,255,255,0.45)] transition-[filter,box-shadow] duration-300 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet focus-visible:ring-offset-2 focus-visible:ring-offset-ink disabled:cursor-wait disabled:opacity-75 sm:w-auto"
          >
            <motion.span
              aria-hidden
              className="pointer-events-none absolute inset-y-[-60%] left-[-55%] w-1/3 rotate-[22deg] bg-gradient-to-r from-transparent via-white/45 to-transparent"
              animate={!loading && !reduced ? { x: ["0%", "470%"], opacity: [0, 0.8, 0] } : { opacity: 0 }}
              transition={{ duration: 1.25, delay: 0.35, repeat: loading || reduced ? 0 : Infinity, repeatDelay: 3.8, ease: "easeInOut" }}
            />
            <span className="relative z-10 inline-flex items-center gap-2">
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
              ) : (
                <>
                  Unwrap {year}
                  <motion.span
                    aria-hidden
                    animate={!reduced ? { x: [0, 3, 0] } : undefined}
                    transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 2.4, ease: "easeInOut" }}
                  >
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </motion.span>
                </>
              )}
            </span>
          </motion.button>
        </div>
      </form>

      <div aria-live="polite" className="min-h-[3.5rem]">
        {error && (
          <div className="mt-3 text-left">
            <p className="text-sm text-gred">{error}</p>
            {suggestions.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-dim">did you mean…</span>
                {suggestions.map((s) => (
                  <button
                    key={s.username}
                    type="button"
                    onClick={() => {
                      setValue(s.username);
                      void submit(s.username);
                    }}
                    className="rounded-full border border-edge bg-panel px-3 py-1 font-mono text-xs text-muted transition hover:border-violet hover:text-fg"
                  >
                    @{s.username}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <p className="mt-2 text-left font-mono text-xs text-dim">
        no idea who to try?{" "}
        <a href="/wrapped/demo" className="text-violet underline-offset-2 hover:underline">
          watch the demo →
        </a>
      </p>

      {/* Loading overlay: real fetch steps + working progress bar. */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-ink px-6"
            role="status"
          >
            <div className="grid w-full max-w-[220px] grid-flow-col grid-rows-7 gap-[3px]">
              {Array.from({ length: 35 }).map((_, i) => (
                <motion.span
                  key={i}
                  className="aspect-square rounded-[2px] bg-violet"
                  initial={{ opacity: 0.08 }}
                  animate={{ opacity: [0.08, 0.9, 0.35] }}
                  transition={
                    reduced
                      ? { duration: 0 }
                      : {
                          duration: 1.2,
                          repeat: Infinity,
                          delay: (i % 12) * 0.09,
                          ease: "easeInOut",
                        }
                  }
                />
              ))}
            </div>
            <div className="mt-8 w-full max-w-[220px]">
              <div className="h-1 overflow-hidden rounded-full bg-panel2">
                <motion.div
                  className="h-full rounded-full bg-violet"
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.35 }}
                />
              </div>
              <p className="mt-3 text-center font-mono text-sm text-muted" aria-live="polite">
                {FETCH_STEPS[step]}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
