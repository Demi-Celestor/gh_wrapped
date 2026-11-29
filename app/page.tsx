import { Github, ArrowRight, Sparkles } from "lucide-react";
import UsernameForm from "@/components/UsernameForm";
import { SITE, defaultYear } from "@/lib/site";
import { TIERS } from "@/lib/tiers";

export default function LandingPage() {
  const year = defaultYear();

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-y-auto px-6 py-16">
      {/* ambient violet glow — same canvas the story lives on */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(60% 50% at 50% 0%, rgba(163,113,247,0.14), transparent 70%), radial-gradient(40% 30% at 85% 90%, rgba(63,185,80,0.08), transparent 70%)",
        }}
      />

      <div className="relative flex w-full max-w-md flex-col items-center text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-edge bg-panel px-3 py-1 font-mono text-xs text-muted">
          <Github className="h-3.5 w-3.5" aria-hidden />
          {SITE.name} · {year} edition
        </div>

        <h1 className="font-display text-[clamp(2.4rem,9vw,4rem)] font-bold leading-[1.05] tracking-tight">
          Your GitHub year,
          <br />
          <span className="text-violet">unwrapped.</span>
        </h1>

        <p className="mt-4 max-w-sm text-balance text-muted">
          Type a username. Get the story — every streak, every language, every
          contribution. Then flex your tier card.
        </p>

        <div className="mt-8 w-full">
          <UsernameForm />
        </div>

        {/* ── the tier ladder: 6 ranks from Tutorial to Final Boss ── */}
        <div className="mt-10 w-full">
          <p className="mb-4 flex items-center justify-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-dim">
            <Sparkles className="h-3.5 w-3.5 text-violet" aria-hidden />
            six ranks. one is yours.
          </p>
          <div className="no-scrollbar -mx-6 flex gap-3 overflow-x-auto px-6 pb-2 sm:mx-0 sm:grid sm:grid-cols-6 sm:gap-2 sm:overflow-visible sm:px-0">
            {TIERS.map((t, i) => (
              <a
                key={t.id}
                href="/wrapped/demo"
                className="group relative flex min-w-[104px] flex-col items-center rounded-xl border border-edge bg-panel/70 px-2 py-3 text-center transition hover:-translate-y-1 hover:border-white/25"
                style={{ boxShadow: `inset 0 -14px 24px -18px ${t.accent}66` }}
                aria-label={`${t.name} tier — ${t.min.toLocaleString("en-US")}+ contributions, ${t.rarity}`}
              >
                <span
                  className="font-slam text-[13px] uppercase leading-none tracking-wide"
                  style={{ color: t.glow }}
                >
                  {t.name}
                </span>
                <span className="mt-1.5 font-mono text-[10px] text-dim">
                  {t.min.toLocaleString("en-US")}+
                </span>
                <span
                  className="mt-1 rounded-full px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-wider"
                  style={{
                    color: t.accent,
                    backgroundColor: `${t.accent}1a`,
                    border: `1px solid ${t.accent}55`,
                  }}
                >
                  {t.rarity}
                </span>
                {/* shimmer line on hover */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-x-2 bottom-1 h-[2px] rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${t.accent}, transparent)`,
                  }}
                />
                <span className="sr-only">rank {i + 1} of 6</span>
              </a>
            ))}
          </div>
          <p className="mt-3 font-mono text-[10px] text-dim">
            holo tier card unlocked at the end of every story · downloadable
          </p>
        </div>

        <p className="mt-6 font-mono text-xs text-dim">
          public data via GitHub&apos;s API · private contributions not included
        </p>
      </div>

      <footer className="relative mt-12 flex items-center justify-center gap-1.5 font-mono text-xs text-dim">
        <span>
          built by{" "}
          <span className="text-muted">{SITE.author}</span> · github.com/Demi-Celestor · get yours →{" "}
          <span className="text-violet">{SITE.url.replace(/^https?:\/\//, "")}</span>
        </span>
        <ArrowRight className="h-3 w-3" aria-hidden />
      </footer>
    </main>
  );
}
