"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Loader2 } from "lucide-react";
import type { WrappedData } from "@/types/wrapped";
import { defaultYear, LOADING_MESSAGES } from "@/lib/site";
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

const USERNAME_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;

const FUN_MIN_MS = 2000; // the fake-but-fun progress gets at least this much runway

export default function UsernameForm() {
  const router = useRouter();
  const reduced = useReducedMotion();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [messageIdx, setMessageIdx] = useState(0);
  const cancelled = useRef(false);

  // Rotate the fake-progress messages while "loading".
  useEffect(() => {
    if (!loading) return;
    const t = setInterval(
      () => setMessageIdx((i) => (i + 1) % LOADING_MESSAGES.length),
      700
    );
    return () => clearInterval(t);
  }, [loading]);

  async function submit(username: string) {
    cancelled.current = false;
    setError(null);
    setSuggestions([]);
    setLoading(true);
    const year = defaultYear();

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
        router.push(`/wrapped/${username}`);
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

  return (
    <div className="relative">
      <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="username" className="sr-only">
          Your GitHub username
        </label>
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
          className={`h-14 w-full flex-1 rounded-xl border bg-panel px-4 font-mono text-base text-fg placeholder:text-dim focus:outline-none focus:ring-2 focus:ring-violet/60 disabled:opacity-60 ${
            error ? "border-gred" : "border-edge"
          }`}
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-14 items-center justify-center gap-2 rounded-xl bg-violet px-6 font-display text-base font-semibold text-ink transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
          ) : (
            <>
              Unwrap {defaultYear()}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </>
          )}
        </button>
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
        <a
          href="/wrapped/demo"
          className="text-violet underline-offset-2 hover:underline"
        >
          watch the demo →
        </a>
      </p>

      {/* Fake-but-fun progress overlay: the year assembling itself. */}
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
                  animate={{
                    opacity: [0.08, 0.9, 0.35],
                  }}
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
            <p className="mt-8 font-mono text-sm text-muted" aria-live="polite">
              {LOADING_MESSAGES[messageIdx]}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
