"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Swords, Volume2, VolumeX, Trophy, Share2, Copy, Check } from "lucide-react";
import type { WrappedData } from "@/types/wrapped";
import { scoreBattle, battleShareText, type BattleVerdict } from "@/lib/battle";
import { sound } from "@/lib/sound";
import { FilmGrain, MeshStage, confettiBurst } from "@/components/ui/FX";
import CountUp from "@/components/ui/CountUp";

type Mode = "entry" | "match";
type BattleState =
  | { phase: "loading" }
  | { phase: "error"; message: string; kind: string }
  | { phase: "ready"; verdict: BattleVerdict };

/* ───────────────────────── entry form ───────────────────────── */

function EntryForm() {
  const router = useRouter();
  const search = useSearchParams();
  const challenge = search.get("challenge") ?? "";
  const [you, setYou] = useState(challenge);
  const [rival, setRival] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  function start() {
    const a = you.trim().replace(/^@/, "");
    const b = rival.trim().replace(/^@/, "");
    if (!a || !b) {
      setErr("two usernames. that's the whole deal.");
      return;
    }
    if (a.toLowerCase() === b.toLowerCase()) {
      setErr("battling yourself is just a stats page — pick a rival.");
      return;
    }
    setErr(null);
    setBusy(true);
    sound.arm();
    router.push(`/battle/${encodeURIComponent(a)}/vs/${encodeURIComponent(b)}`);
  }

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-ink px-6 py-10">
      <MeshStage a="#f0883e" b="#a371f7" />
      <FilmGrain />
      <div className="relative w-full max-w-md">
        <div className="mb-8 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 font-mono text-xs text-gold">
            <Swords className="h-3.5 w-3.5" aria-hidden />
            battle mode
          </span>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight">
            Two devs. <span className="text-gold">One year.</span>
          </h1>
          <p className="mt-2 text-sm text-muted">
            Six categories. Transparent scoring. One winner banner to flex.
          </p>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-edge bg-panel p-5">
          <label className="block">
            <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-dim">
              {challenge ? "you (challenged)" : "you"}
            </span>
            <input
              value={you}
              onChange={(e) => setYou(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && start()}
              placeholder="torvalds"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="h-12 w-full rounded-xl border border-edge bg-panel2 px-4 font-mono text-sm outline-none transition focus:border-gold"
            />
          </label>

          <div className="flex items-center justify-center" aria-hidden>
            <Swords className="h-5 w-5 text-dim" />
          </div>

          <label className="block">
            <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-dim">
              rival
            </span>
            <input
              value={rival}
              onChange={(e) => setRival(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && start()}
              placeholder="gaearon"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="h-12 w-full rounded-xl border border-edge bg-panel2 px-4 font-mono text-sm outline-none transition focus:border-gold"
            />
          </label>

          {err && (
            <p className="text-center font-mono text-xs text-gred" role="alert">
              {err}
            </p>
          )}

          <button
            onClick={start}
            disabled={busy}
            className="ghw-ripple-host mt-1 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gold font-display font-bold text-ink transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
          >
            <Swords className="h-4 w-4" aria-hidden />
            {busy ? "starting…" : "start the battle"}
          </button>
        </div>

        <p className="mt-6 text-center font-mono text-xs text-dim">
          <Link href="/" className="underline decoration-dotted hover:text-muted">
            ← back to solo mode
          </Link>
        </p>
      </div>
    </main>
  );
}

/* ───────────────────────── the match ───────────────────────── */

const STAGES = ["vs", "numbers", "duels", "languages", "verdict"] as const;
const STAGE_MS = 6500;

export default function BattleClient({
  mode,
  user1,
  user2,
}: {
  mode: Mode;
  user1?: string;
  user2?: string;
}) {
  if (mode === "entry") return <EntryForm />;

  return <MatchStage user1={user1!} user2={user2!} />;
}

function MatchStage({ user1, user2 }: { user1: string; user2: string }) {
  const reduced = useReducedMotion();
  const [state, setState] = useState<BattleState>({ phase: "loading" });
  const [stage, setStage] = useState(0);
  const [manual, setManual] = useState(false);
  const [muted, setMuted] = useState(sound.isMuted());
  const [copied, setCopied] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const armedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [r1, r2] = await Promise.all([
          fetch(`/api/wrapped/${encodeURIComponent(user1)}`).then(async (r) => ({
            ok: r.ok,
            body: await r.json(),
          })),
          fetch(`/api/wrapped/${encodeURIComponent(user2)}`).then(async (r) => ({
            ok: r.ok,
            body: await r.json(),
          })),
        ]);
        if (cancelled) return;
        if (!r1.ok || !r2.ok) {
          const bad = !r1.ok ? r1 : r2;
          setState({
            phase: "error",
            kind: bad.body?.error ?? "unknown",
            message:
              bad.body?.error === "not_found"
                ? `GitHub has no user “${!r1.ok ? user1 : user2}”. Typos happen to the best of us.`
                : (bad.body?.message ?? "Something went sideways."),
          });
          return;
        }
        const a = r1.body as WrappedData;
        const b = r2.body as WrappedData;
        setState({ phase: "ready", verdict: scoreBattle(a, b) });
      } catch {
        if (!cancelled)
          setState({ phase: "error", kind: "network", message: "Network hiccup. Try again." });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user1, user2]);

  const arm = useCallback(() => {
    if (armedRef.current) return;
    armedRef.current = true;
    sound.arm();
    if (!sound.isMuted()) {
      setMuted(false);
      sound.padSwell();
    }
  }, []);

  // auto-advance stages until verdict (verdict stays)
  useEffect(() => {
    if (state.phase !== "ready" || manual || reduced) return;
    if (stage >= STAGES.length - 1) return;
    const t = setTimeout(() => {
      setStage((s) => s + 1);
      sound.whoosh();
    }, STAGE_MS);
    return () => clearTimeout(t);
  }, [stage, state.phase, manual, reduced]);

  // confetti + chime when the verdict lands
  useEffect(() => {
    if (state.phase !== "ready") return;
    if (stage !== STAGES.length - 1) return;
    const v = state.verdict;
    sound.chime();
    if (rootRef.current && v.winner !== "tie") {
      confettiBurst(rootRef.current, ["#e3b341", "#f0883e", "#a371f7", "#3fb950"]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, state.phase]);

  const toggleMute = useCallback(() => {
    const now = !sound.isMuted();
    sound.setMuted(now);
    setMuted(now);
    if (!now) {
      sound.arm();
      sound.padSwell();
    }
  }, []);

  const go = useCallback(
    (dir: 1 | -1) => {
      setManual(true);
      setStage((s) => Math.min(STAGES.length - 1, Math.max(0, s + dir)));
      sound.whoosh();
    },
    []
  );

  if (state.phase === "loading") {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-ink">
        <div className="flex items-center gap-3 font-mono text-sm text-muted">
          <span>{user1}</span>
          <Swords className="h-4 w-4 animate-pulse text-gold" aria-hidden />
          <span>{user2}</span>
        </div>
        <p className="font-mono text-xs text-dim" aria-live="polite">
          fetching both years…
        </p>
      </main>
    );
  }

  if (state.phase === "error") {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-5 bg-ink px-6">
        <div className="w-full max-w-sm rounded-2xl border border-edge bg-panel p-6 text-center">
          <h1 className="font-display text-xl font-semibold">The battle never started.</h1>
          <p className="mt-2 text-sm text-muted">{state.message}</p>
          <div className="mt-5 flex justify-center gap-2">
            <Link
              href="/battle"
              className="rounded-lg bg-gold px-4 py-2 font-display text-sm font-bold text-ink"
            >
              Try again
            </Link>
            <Link
              href="/"
              className="rounded-lg border border-edge px-4 py-2 font-display text-sm text-muted"
            >
              Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const v = state.verdict;

  return (
    <div
      ref={rootRef}
      onPointerDown={arm}
      className="fixed inset-0 flex h-dvh touch-none flex-col overflow-hidden bg-ink"
    >
      {!reduced && <MeshStage a="#f0883e" b="#a371f7" />}
      <FilmGrain />

      {/* progress */}
      <div className="relative z-20 flex gap-1 px-3 pt-3">
        {STAGES.map((s, i) => (
          <button
            key={s}
            onClick={() => {
              setManual(true);
              setStage(i);
            }}
            aria-label={`Stage: ${s}`}
            className="h-[3px] flex-1 overflow-hidden rounded-full bg-panel2"
          >
            <span
              className="block h-full origin-left transition-transform duration-300"
              style={{
                transform: `scaleX(${i < stage ? 1 : i === stage ? 1 : 0})`,
                background: "linear-gradient(90deg,#f0883e,#e3b341)",
              }}
            />
          </button>
        ))}
      </div>

      {/* header */}
      <div className="relative z-20 flex items-center justify-between px-4 pt-3">
        <span className="font-mono text-xs text-dim">
          @{v.a.username} vs @{v.b.username}
        </span>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-edge bg-panel/60 px-2 py-0.5 font-mono text-[10px] text-dim">
            {v.a.year} · battle
          </span>
          <button
            onClick={toggleMute}
            aria-label={muted ? "Unmute sound" : "Mute sound"}
            aria-pressed={!muted}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-edge bg-panel/60 text-muted transition hover:text-fg"
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" aria-hidden /> : <Volume2 className="h-3.5 w-3.5" aria-hidden />}
          </button>
        </div>
      </div>

      {/* stages */}
      <div className="relative z-10 flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={STAGES[stage]}
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0, y: reduced ? 0 : 40, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: reduced ? 0 : -40, filter: "blur(8px)" }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
          >
            {stage === 0 && <VsIntro v={v} reduced={!!reduced} />}
            {stage === 1 && <NumbersDuel v={v} />}
            {stage === 2 && <DuelsStage v={v} />}
            {stage === 3 && <LanguagesStage v={v} />}
            {stage === 4 && <VerdictStage v={v} copied={copied} onCopied={setCopied} />}
          </motion.div>
        </AnimatePresence>

        {/* Tap zones are only needed while navigating the story.
            On the verdict screen they would sit over the action buttons and
            intercept clicks, so remove them from the final stage. */}
        {stage < STAGES.length - 1 && (
          <>
            <button
              aria-label="Previous stage"
              className="absolute inset-y-0 left-0 z-10 w-[30%] cursor-default focus:outline-none"
              onClick={() => go(-1)}
            />
            <button
              aria-label="Next stage"
              className="absolute inset-y-0 right-0 z-10 w-[70%] cursor-default focus:outline-none"
              onClick={() => go(1)}
            />
          </>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────── stages ───────────────────────── */

function SideAvatar({
  data,
  glow,
  align,
}: {
  data: WrappedData;
  glow: boolean;
  align: "left" | "right";
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: align === "left" ? -40 : 40 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: "spring", stiffness: 220, damping: 20 }}
      className={`flex min-w-0 flex-col items-center gap-2 ${glow ? "" : "opacity-70"}`}
      style={{ filter: glow ? `drop-shadow(0 0 18px ${data.personality.accent})` : undefined }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={data.avatarUrl}
        alt={data.name}
        className="h-16 w-16 rounded-full border-2 object-cover"
        style={{ borderColor: glow ? data.personality.accent : "#30363d" }}
      />
      <span className="max-w-[26vw] truncate font-mono text-xs text-fg">@{data.username}</span>
    </motion.div>
  );
}

function VsIntro({ v, reduced }: { v: BattleVerdict; reduced: boolean }) {
  return (
    <div className="flex w-full max-w-md flex-col items-center px-6">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-dim">
        {v.a.year} · the showdown
      </p>
      <div className="mt-8 flex w-full items-center justify-center gap-6">
        <SideAvatar data={v.a} glow align="left" />
        <motion.div
          initial={reduced ? {} : { scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.3 }}
          className="font-slam text-4xl text-gold"
          style={{ textShadow: "0 0 24px rgba(227,179,65,0.6)" }}
        >
          VS
        </motion.div>
        <SideAvatar data={v.b} glow align="right" />
      </div>
      <p className="mt-8 text-center text-sm text-muted">
        {v.a.totalContributions.toLocaleString("en-US")} contributions against{" "}
        {v.b.totalContributions.toLocaleString("en-US")}. Six categories. One winner.
      </p>
    </div>
  );
}

function NumbersDuel({ v }: { v: BattleVerdict }) {
  const c = v.categories[0]; // contributions
  return (
    <div className="flex w-full max-w-md flex-col items-center px-6">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-dim">
        category 1 · contributions
      </p>
      <div className="mt-6 grid w-full grid-cols-[1fr_auto_1fr] items-center gap-2">
        <div className="text-center">
          <div
            className="ghw-num-glow font-display text-4xl font-bold tabular-nums"
            style={{
              ["--glow" as string]: c.winner === "a" ? "#3fb950" : "#8b949e",
              color: c.winner === "a" ? "#fff" : "#8b949e",
            }}
          >
            <CountUp value={v.a.totalContributions} />
          </div>
          <div className="mt-1 font-mono text-[10px] text-dim">@{v.a.username}</div>
        </div>
        <span className="font-slam text-2xl text-dim">/</span>
        <div className="text-center">
          <div
            className="ghw-num-glow font-display text-4xl font-bold tabular-nums"
            style={{
              ["--glow" as string]: c.winner === "b" ? "#3fb950" : "#8b949e",
              color: c.winner === "b" ? "#fff" : "#8b949e",
            }}
          >
            <CountUp value={v.b.totalContributions} />
          </div>
          <div className="mt-1 font-mono text-[10px] text-dim">@{v.b.username}</div>
        </div>
      </div>
      <p className="mt-6 font-mono text-xs" style={{ color: c.winner === "tie" ? "#8b949e" : "#3fb950" }}>
        {c.winner === "tie"
          ? "dead even."
          : `point → @${c.winner === "a" ? v.a.username : v.b.username}`}
      </p>
    </div>
  );
}

function DuelsStage({ v }: { v: BattleVerdict }) {
  const duels = v.categories.slice(1, 5); // streak, peak, active, followers, stars → 4 shown
  return (
    <div className="flex w-full max-w-md flex-col gap-2.5 px-6">
      <p className="mb-1 text-center font-mono text-xs uppercase tracking-[0.25em] text-dim">
        the undercard
      </p>
      {duels.map((c, i) => {
        const w = v[c.winner === "a" ? "a" : "b"];
        return (
          <motion.div
            key={c.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.12 }}
            className="flex items-center justify-between rounded-xl border border-edge bg-panel px-4 py-3"
          >
            <span
              className={`w-20 font-mono text-sm tabular-nums ${
                c.winner === "a" ? "font-bold text-ggreen" : "text-muted"
              }`}
            >
              {c.a}
            </span>
            <span className="flex-1 text-center font-mono text-[10px] uppercase tracking-wider text-dim">
              {c.label}
            </span>
            <span
              className={`w-20 text-right font-mono text-sm tabular-nums ${
                c.winner === "b" ? "font-bold text-ggreen" : "text-muted"
              }`}
            >
              {c.b}
            </span>
          </motion.div>
        );
      })}
      <p className="mt-2 text-center font-mono text-[11px] text-dim">
        green takes the point · stars &amp; followers count too
      </p>
    </div>
  );
}

function LanguagesStage({ v }: { v: BattleVerdict }) {
  return (
    <div className="flex w-full max-w-md flex-col items-center px-6">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-dim">
        language compatibility
      </p>
      <div className="mt-6 flex items-baseline gap-2">
        <span
          className="font-display text-7xl font-bold text-fg"
          style={{ textShadow: "0 0 40px rgba(163,113,247,0.5)" }}
        >
          <CountUp value={v.languageMatchPct} suffix="%" />
        </span>
      </div>
      <p className="mt-2 text-sm text-muted">
        {v.languageMatchPct >= 60
          ? "basically the same brain."
          : v.languageMatchPct >= 30
            ? "some overlap. it could work."
            : "you two would NOT survive a shared codebase."}
      </p>

      {v.sharedLanguages.length > 0 && (
        <div className="mt-6 w-full space-y-1.5">
          {v.sharedLanguages.map((l, i) => (
            <motion.div
              key={l.name}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.08 }}
              className="flex items-center justify-between font-mono text-xs"
            >
              <span className="flex items-center gap-2 text-muted">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: l.color }} />
                {l.name}
              </span>
              <span className="text-dim">
                <span className={l.aPct >= l.bPct ? "text-ggreen" : ""}>{l.aPct}%</span>
                {" / "}
                <span className={l.bPct >= l.aPct ? "text-ggreen" : ""}>{l.bPct}%</span>
              </span>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function VerdictStage({
  v,
  copied,
  onCopied,
}: {
  v: BattleVerdict;
  copied: boolean;
  onCopied: (b: boolean) => void;
}) {
  const winner = v.winner;
  const w = winner === "a" ? v.a : v.b;
  const url = typeof window !== "undefined" ? window.location.href : "";

  async function share() {
    const text = battleShareText(v, url);
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: "GHWrapped battle", text, url });
        return;
      } catch {
        /* dismissed */
      }
    }
    await navigator.clipboard.writeText(text).catch(() => {});
    onCopied(true);
    setTimeout(() => onCopied(false), 2000);
  }

  return (
    <div className="flex h-full w-full max-w-md flex-col items-center justify-center px-6 py-6">
      <Trophy className="h-10 w-10 text-gold" aria-hidden />
      <motion.h1
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 16 }}
        className="mt-3 text-center font-display text-3xl font-bold tracking-tight"
      >
        {winner === "tie" ? (
          "A perfect tie."
        ) : (
          <>
            <span style={{ color: w.personality.accent }}>@{w.username}</span> takes it.
          </>
        )}
      </motion.h1>

      {/* score breakdown */}
      <div className="mt-6 w-full rounded-2xl border border-edge bg-panel p-4">
        <div className="flex items-center justify-between font-display text-2xl font-bold">
          <span className={winner === "a" ? "text-gold" : "text-muted"}>{v.scoreA}</span>
          <span className="font-mono text-[10px] uppercase tracking-widest text-dim">
            final score
          </span>
          <span className={winner === "b" ? "text-gold" : "text-muted"}>{v.scoreB}</span>
        </div>
        <div className="mt-3 space-y-1.5">
          {v.categories.map((c) => (
            <div key={c.id} className="flex items-center justify-between font-mono text-[11px]">
              <span className={c.winner === "a" ? "font-bold text-ggreen" : "text-dim"}>
                {c.a}
              </span>
              <span className="text-dim">{c.label}</span>
              <span className={c.winner === "b" ? "font-bold text-ggreen" : "text-dim"}>
                {c.b}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 flex w-full gap-2">
        <button
          onClick={share}
          className="ghw-ripple-host inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-gold font-display text-sm font-bold text-ink transition hover:brightness-110 active:scale-[0.98]"
        >
          <Share2 className="h-4 w-4" aria-hidden />
          Share the battle
        </button>
        <Link
          href="/battle"
          className="ghw-ripple-host inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-edge bg-panel font-display text-sm font-medium text-muted transition hover:border-muted"
        >
          <Swords className="h-4 w-4" aria-hidden />
          New battle
        </Link>
      </div>
      <p aria-live="polite" className="mt-2 h-4 font-mono text-[11px] text-ggreen">
        {copied && "battle text copied"}
      </p>
      <p className="mt-3 text-center font-mono text-[10px] text-dim">
        {v.languageMatchPct}% language-compatible · get yours →{" "}
        <Link href="/" className="underline decoration-dotted">
          home
        </Link>
      </p>
    </div>
  );
}
