"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Copy, Download, Share2, Loader2, Swords } from "lucide-react";
import type { WrappedData } from "@/types/wrapped";
import {
  ShareFrame,
  SHARE_FORMATS,
  SHARE_LAYOUTS,
  type ShareFormat,
  type ShareLayoutId,
} from "@/components/ui/ShareFrame";
import { tierFor } from "@/lib/tiers";
import { shareText, SITE } from "@/lib/site";
import { confettiBurst } from "@/components/ui/FX";
import { sound } from "@/lib/sound";

type Feedback = "idle" | "copied" | "copied-link" | "saved" | "unsupported";

/**
 * Scene — The CTA. "Now it's your turn."
 *
 * Two-axis download picker: LAYOUT (minimal / poster / terminal) ×
 * FORMAT (story / post / 4:5 portrait / card), rendered off-screen at
 * true pixel size and captured at 2x. Plus share, copy link, copy text,
 * confetti on save, and the battle-mode challenge CTA.
 */
export default function Scene10CTA({ data }: { data: WrappedData }) {
  const tier = tierFor(data.totalContributions);
  const [feedback, setFeedback] = useState<Feedback>("idle");
  const [layout, setLayout] = useState<ShareLayoutId>("poster");
  const [format, setFormat] = useState<ShareFormat>(SHARE_FORMATS[2]); // 4:5 default
  const [rendering, setRendering] = useState(false);
  const [savedLayout, setSavedLayout] = useState<string | null>(null);
  const frameEl = useRef<HTMLDivElement | null>(null);
  const mainRef = useRef<HTMLDivElement>(null);

  const url = `${SITE.url}/wrapped/${encodeURIComponent(data.username)}?year=${data.year}`;
  const text = shareText(data, url);

  function flash(kind: Feedback) {
    setFeedback(kind);
    setTimeout(() => setFeedback("idle"), 2200);
  }

  async function onShare() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: `${SITE.name} · ${data.year}`, text, url });
        return;
      } catch {
        // user dismissed — fall through to copy
      }
    }
    await copyText(text);
    flash("copied");
  }

  async function copyText(t: string) {
    try {
      await navigator.clipboard.writeText(t);
    } catch {
      // clipboard API blocked — legacy fallback
      const ta = document.createElement("textarea");
      ta.value = t;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
  }

  async function onDownload() {
    const el = frameEl.current;
    if (!el) return;
    setRendering(true);
    try {
      const { toPng } = await import("html-to-image");
      // Frames are true pixel size; 2x → e.g. portrait 1080×1350 → 2160×2700.
      const dataUrl = await toPng(el, {
        pixelRatio: 2,
        backgroundColor: "#0d1117",
        cacheBust: true,
      });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `ghwrapped-${data.username}-${data.year}-${tier.id}-${layout}-${format.id}.png`;
      a.click();
      flash("saved");
      setSavedLayout(layout);
      sound.chime();
      if (mainRef.current) {
        confettiBurst(mainRef.current, [tier.accent, tier.glow, "#a371f7", "#e3b341", "#58a6ff"]);
      }
    } catch {
      flash("unsupported");
    } finally {
      setRendering(false);
    }
  }

  return (
    <div
      ref={mainRef}
      className="relative flex h-full w-full items-center justify-center overflow-y-auto px-6 py-8"
    >
      <div className="flex w-full max-w-md flex-col items-center text-center">
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display font-bold leading-tight tracking-tight"
          style={{ fontSize: "clamp(1.8rem, 8vw, 2.6rem)" }}
        >
          Now it&apos;s <span className="text-violet">your</span> turn.
        </motion.h1>

        {/* ── layout picker (the design) ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-6 w-full"
        >
          <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-dim">
            pick a card layout
          </p>
          <div className="flex gap-1.5" role="group" aria-label="Card layout">
            {SHARE_LAYOUTS.map((l) => {
              const active = layout === l.id;
              return (
                <button
                  key={l.id}
                  onClick={() => {
                    setLayout(l.id);
                    sound.blip();
                  }}
                  aria-pressed={active}
                  className={`ghw-ripple-host flex h-11 flex-1 flex-col items-center justify-center rounded-xl border font-display text-xs font-medium transition active:scale-[0.98] ${
                    active
                      ? "border-violet bg-violet/15 text-fg"
                      : "border-edge bg-panel text-muted hover:border-muted"
                  }`}
                >
                  <span className="font-semibold">{l.label}</span>
                  <span className="font-mono text-[8px] text-dim">{l.hint}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* ── live preview of the selected layout × format ── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, type: "spring", stiffness: 220, damping: 20 }}
          className="mt-4 w-full"
        >
          <div
            className="relative mx-auto overflow-hidden rounded-xl border border-edge"
            style={{ width: 250, height: 250 * (format.height / format.width) }}
          >
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: format.width,
                height: format.height,
                transform: `scale(${250 / format.width})`,
                transformOrigin: "top left",
              }}
            >
              <ShareFrame data={data} format={format} layout={layout} />
            </div>
          </div>
          <p className="mt-2 font-mono text-[10px] text-dim">
            {layout} · {format.hint} · downloads at 2x
          </p>
        </motion.div>

        {/* ── format picker (the canvas) ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-3 w-full"
        >
          <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-dim">
            pick a format
          </p>
          <div className="flex gap-1.5" role="group" aria-label="Download format">
            {SHARE_FORMATS.map((f) => {
              const active = format.id === f.id;
              return (
                <button
                  key={f.id}
                  onClick={() => {
                    setFormat(f);
                    sound.blip();
                  }}
                  aria-pressed={active}
                  title={f.hint}
                  className={`ghw-ripple-host flex h-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl border font-display text-xs font-medium transition active:scale-[0.98] ${
                    active
                      ? "border-violet bg-violet/15 text-fg"
                      : "border-edge bg-panel text-muted hover:border-muted"
                  }`}
                >
                  <span className="font-semibold">{f.label}</span>
                  <span className="font-mono text-[8px] text-dim">{f.hint}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* ── actions ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-4 flex w-full flex-col gap-2"
        >
          <button
            onClick={onShare}
            className="ghw-ripple-host inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-violet font-display font-semibold text-ink transition hover:brightness-110 active:scale-[0.98]"
          >
            <Share2 className="h-4 w-4" aria-hidden />
            Share my wrapped
          </button>

          <div className="flex gap-2">
            <button
              onClick={async () => {
                await copyText(text);
                flash("copied");
              }}
              className="ghw-ripple-host inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-edge bg-panel font-display text-sm font-medium transition hover:border-muted active:scale-[0.98]"
            >
              {feedback === "copied" ? (
                <Check className="h-4 w-4 text-ggreen" aria-hidden />
              ) : (
                <Copy className="h-4 w-4" aria-hidden />
              )}
              {feedback === "copied" ? "Text copied" : "Copy text"}
            </button>
            <button
              onClick={async () => {
                await copyText(url);
                flash("copied-link");
              }}
              className="ghw-ripple-host inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-edge bg-panel font-display text-sm font-medium transition hover:border-muted active:scale-[0.98]"
            >
              {feedback === "copied-link" ? (
                <Check className="h-4 w-4 text-ggreen" aria-hidden />
              ) : (
                <Copy className="h-4 w-4" aria-hidden />
              )}
              {feedback === "copied-link" ? "Link copied" : "Copy link"}
            </button>
            <button
              onClick={onDownload}
              disabled={rendering}
              className="ghw-ripple-host inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-edge bg-panel font-display text-sm font-medium transition hover:border-muted active:scale-[0.98] disabled:opacity-60"
            >
              {rendering ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              ) : feedback === "saved" ? (
                <Check className="h-4 w-4 text-ggreen" aria-hidden />
              ) : (
                <Download className="h-4 w-4" aria-hidden />
              )}
              {rendering
                ? "Rendering…"
                : feedback === "saved"
                  ? "Saved"
                  : `Save ${format.label}`}
            </button>
          </div>

          {/* ── challenge a friend → battle mode ── */}
          <Link
            href={`/battle?challenge=${encodeURIComponent(data.username)}`}
            className="ghw-ripple-host mt-1 inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-gold/40 bg-gold/10 font-display text-sm font-semibold text-gold transition hover:bg-gold/20 active:scale-[0.98]"
          >
            <Swords className="h-4 w-4" aria-hidden />
            Challenge a friend — battle mode
          </Link>

          <p aria-live="polite" className="mt-1 h-4 font-mono text-[11px] text-ggreen">
            {feedback === "copied" && "share text copied — paste it anywhere"}
            {feedback === "saved" && `saved ${savedLayout} ${format.label} at 2x — go flex it`}
            {feedback === "unsupported" && "couldn't render the image — screenshot works too"}
          </p>
        </motion.div>

        {/* disclaimers */}
        <p className="mt-4 max-w-xs text-balance font-mono text-[10px] leading-relaxed text-dim">
          private contributions not included ·{" "}
          <Link href="/auth" className="underline decoration-dotted hover:text-muted">
            sign in to unlock
          </Link>
          <br />
          data via GitHub&apos;s API · cached daily
        </p>

        <Link href="/" className="mt-5 font-mono text-xs text-muted transition hover:text-violet">
          ← {SITE.name} by {SITE.author}
        </Link>
      </div>

      {/* ═══ off-screen render target — current layout×format, true pixel size ═══ */}
      <div aria-hidden className="pointer-events-none fixed left-[-99999px] top-0">
        <div ref={frameEl}>
          <ShareFrame data={data} format={format} layout={layout} />
        </div>
      </div>
    </div>
  );
}
