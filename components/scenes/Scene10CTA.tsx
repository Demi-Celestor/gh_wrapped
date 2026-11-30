"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Copy, Download, Share2, Smartphone, Square, IdCard, Loader2 } from "lucide-react";
import type { WrappedData } from "@/types/wrapped";
import TierCard from "@/components/ui/TierCard";
import { ShareFrame, SHARE_FORMATS, type ShareFormat } from "@/components/ui/ShareFrame";
import { tierFor } from "@/lib/tiers";
import { shareText, SITE } from "@/lib/site";

type Feedback = "idle" | "copied" | "copied-link" | "saved" | "unsupported";

/**
 * Scene 10 — The CTA. "Now it's your turn."
 *
 * Share (Web Share API) + copy link, and the download bar: pick a format —
 * Story 9:16 (1080×1920), Post 1:1 (1080×1080) or Card 3:4 (1080×1440) —
 * and the matching ShareFrame is rendered off-screen at true pixel size
 * and saved as a platform-native PNG.
 */
export default function Scene10CTA({ data }: { data: WrappedData }) {
  const tier = tierFor(data.totalContributions);
  const [feedback, setFeedback] = useState<Feedback>("idle");
  const [format, setFormat] = useState<ShareFormat>(SHARE_FORMATS[0]);
  const [rendering, setRendering] = useState<ShareFormat["id"] | null>(null);
  const frameEls = useRef<Record<string, HTMLDivElement | null>>({});

  const url = `${SITE.url}/wrapped/${data.username}`;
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
    const el = frameEls.current[format.id];
    if (!el) return;
    setRendering(format.id);
    try {
      const { toPng } = await import("html-to-image");
      // Frames are laid out at true pixel size (1080×…) — pixelRatio 1
      // gives exact platform-native dimensions with zero blur.
      const dataUrl = await toPng(el, {
        pixelRatio: 1,
        backgroundColor: "#0d1117",
        cacheBust: true,
      });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `ghwrapped-${data.username}-${data.year}-${tier.id}-${format.id}.png`;
      a.click();
      flash("saved");
    } catch {
      flash("unsupported");
    } finally {
      setRendering(null);
    }
  }

  const formatIcon = {
    story: <Smartphone className="h-3.5 w-3.5" aria-hidden />,
    post: <Square className="h-3.5 w-3.5" aria-hidden />,
    card: <IdCard className="h-3.5 w-3.5" aria-hidden />,
  } as const;

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-y-auto px-6 py-8">
      <div className="flex w-full max-w-md flex-col items-center text-center">
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display font-bold leading-tight tracking-tight"
          style={{ fontSize: "clamp(1.8rem, 8vw, 2.6rem)" }}
        >
          Now it&apos;s <span className="text-violet">your</span> turn.
        </motion.h1>

        {/* the premium tier card on screen */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 220, damping: 20, delay: 0.2 }}
          className="mt-6 w-full max-w-[300px]"
        >
          <TierCard data={data} tier={tier} interactive={false} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-6 flex w-full flex-col gap-2"
        >
          <button
            onClick={onShare}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-violet font-display font-semibold text-ink transition hover:brightness-110 active:scale-[0.98]"
          >
            <Share2 className="h-4 w-4" aria-hidden />
            Share my wrapped
          </button>

          {/* ── format picker ── */}
          <div className="mt-1">
            <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-dim">
              pick a download format
            </p>
            <div className="flex gap-1.5" role="group" aria-label="Download format">
              {SHARE_FORMATS.map((f) => {
                const active = format.id === f.id;
                return (
                  <button
                    key={f.id}
                    onClick={() => setFormat(f)}
                    aria-pressed={active}
                    title={f.hint}
                    className={`flex h-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl border font-display text-xs font-medium transition active:scale-[0.98] ${
                      active
                        ? "border-violet bg-violet/15 text-fg"
                        : "border-edge bg-panel text-muted hover:border-muted"
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      {formatIcon[f.id]}
                      {f.label}
                    </span>
                    <span className="font-mono text-[8px] text-dim">{f.hint}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={async () => {
                await copyText(url);
                flash("copied-link");
              }}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-edge bg-panel font-display text-sm font-medium transition hover:border-muted active:scale-[0.98]"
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
              disabled={rendering !== null}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-edge bg-panel font-display text-sm font-medium transition hover:border-muted active:scale-[0.98] disabled:opacity-60"
            >
              {rendering !== null ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              ) : feedback === "saved" ? (
                <Check className="h-4 w-4 text-ggreen" aria-hidden />
              ) : (
                <Download className="h-4 w-4" aria-hidden />
              )}
              {rendering !== null
                ? "Rendering…"
                : feedback === "saved"
                  ? "Saved"
                  : `Save ${format.label} PNG`}
            </button>
          </div>
          <p aria-live="polite" className="mt-1 h-4 font-mono text-[11px] text-ggreen">
            {feedback === "copied" && "share text copied — paste it anywhere"}
            {feedback === "unsupported" && "couldn't render the image — screenshot works too"}
          </p>
        </motion.div>

        {/* disclaimers */}
        <p className="mt-4 max-w-xs text-balance font-mono text-[10px] leading-relaxed text-dim">
          private contributions not included · sign-in coming soon
          <br />
          data via GitHub&apos;s API · cached daily
        </p>

        <Link
          href="/"
          className="mt-5 font-mono text-xs text-muted transition hover:text-violet"
        >
          ← {SITE.name} by {SITE.author}
        </Link>
      </div>

      {/* ═══ off-screen render targets — true pixel size, one per format ═══ */}
      <div aria-hidden className="pointer-events-none fixed left-[-99999px] top-0">
        {SHARE_FORMATS.map((f) => (
          <div key={f.id} ref={(el) => { frameEls.current[f.id] = el; }}>
            <ShareFrame data={data} format={f}>
              <div
                style={{
                  width:
                    f.id === "post"
                      ? "42cqw"
                      : f.id === "card"
                        ? "84cqw"
                        : "62cqw",
                }}
              >
                <TierCard data={data} tier={tier} interactive={false} />
              </div>
            </ShareFrame>
          </div>
        ))}
      </div>
    </div>
  );
}
