import { Github, ArrowRight, Sparkles } from "lucide-react";
import UsernameForm from "@/components/UsernameForm";
import { SITE, defaultYear } from "@/lib/site";
import { TIERS } from "@/lib/tiers";

export default function LandingPage() {
  const year = defaultYear();

  return (
    <main className="relative flex min-h-dvh flex-col overflow-x-hidden px-5 py-10 sm:px-8 sm:py-12 lg:px-12 lg:py-10">
      {/* Ambient color — shared with the story player. */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(60% 50% at 50% 0%, rgba(163,113,247,0.14), transparent 70%), radial-gradient(40% 30% at 85% 90%, rgba(63,185,80,0.08), transparent 70%)",
        }}
      />

      <div className="relative mx-auto grid w-full max-w-7xl flex-1 items-center gap-12 py-4 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] xl:gap-16">
        {/* Hero / username entry */}
        <section className="mx-auto flex w-full max-w-2xl flex-col items-center text-center xl:mx-0 xl:items-start xl:text-left">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-edge bg-panel px-3 py-1 font-mono text-xs text-muted">
            <Github className="h-3.5 w-3.5" aria-hidden />
            {SITE.name} · {year} edition
          </div>

          <h1 className="font-display text-[clamp(2.8rem,4.8vw,4.7rem)] font-bold leading-[0.98] tracking-tight">
            <span className="block">Your GitHub year,</span>
            <span className="block text-violet">unwrapped.</span>
          </h1>

          <p className="mt-5 max-w-xl text-balance text-base leading-relaxed text-muted sm:text-lg xl:mt-6">
            Type a username. Get the story — every streak, every language, every
            contribution. Then flex your tier card.
          </p>

          <div className="mt-8 w-full max-w-2xl">
            <UsernameForm />
          </div>

          <div className="mt-8 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-dim">
            <span className="h-px w-8 bg-edge" />
            public GitHub data · your year in code
          </div>
        </section>

        {/* Rank system — expanded into a proper desktop showcase. */}
        <section className="relative mx-auto w-full max-w-2xl xl:max-w-none">
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-8 rounded-[36px] opacity-60 blur-2xl"
            style={{
              background:
                "radial-gradient(60% 60% at 50% 45%, rgba(163,113,247,0.12), transparent 75%)",
            }}
          />

          <div className="relative overflow-hidden rounded-[28px] border border-edge bg-panel/45 p-5 shadow-2xl shadow-black/20 backdrop-blur-sm sm:p-7 lg:p-8">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-40"
              style={{
                background:
                  "linear-gradient(135deg, rgba(255,255,255,0.035), transparent 45%, rgba(163,113,247,0.045))",
              }}
            />

            <div className="relative">
              <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-dim">
                    the rank system
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                    Six ranks. One is yours.
                  </h2>
                </div>
                <span className="font-mono text-[10px] tracking-wider text-dim">
                  {year} / 06 DEVELOPER RANKS
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {TIERS.map((t, i) => (
                  <a
                    key={t.id}
                    href="/wrapped/demo"
                    className="group relative flex min-h-[138px] min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-edge bg-ink/65 p-4 text-left transition duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-panel sm:min-h-[158px] sm:p-4"
                    style={{
                      boxShadow: `inset 0 -22px 36px -28px ${t.accent}88`,
                    }}
                    aria-label={`${t.name} tier — ${t.min.toLocaleString("en-US")}+ contributions, ${t.rarity}`}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] tracking-[0.18em] text-dim">
                        0{i + 1}
                      </span>
                      <span
                        className="rounded-full px-2 py-1 font-mono text-[8px] uppercase tracking-wider"
                        style={{
                          color: t.accent,
                          backgroundColor: `${t.accent}1a`,
                          border: `1px solid ${t.accent}55`,
                        }}
                      >
                        {t.rarity}
                      </span>
                    </span>

                    <span
                      className="mt-5 break-words font-slam text-[clamp(11px,1.05vw,15px)] uppercase leading-[1.08] tracking-wide"
                      style={{ color: t.glow }}
                    >
                      {t.name}
                    </span>

                    <span className="mt-2 font-mono text-[10px] text-dim">
                      {t.min.toLocaleString("en-US")}+ contributions
                    </span>

                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-x-4 bottom-2 h-px origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100"
                      style={{
                        background: `linear-gradient(90deg, transparent, ${t.accent}, transparent)`,
                      }}
                    />
                  </a>
                ))}
              </div>

              <div className="mt-5 flex flex-col gap-3 border-t border-edge pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="font-mono text-[10px] leading-relaxed text-dim">
                  holo tier card unlocked at the end of every story · downloadable
                </p>
                <a
                  href="/wrapped/demo"
                  className="inline-flex items-center gap-2 font-mono text-xs text-violet transition hover:gap-3"
                >
                  watch the demo <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </a>
              </div>
            </div>
          </div>

          <p className="mt-4 text-center font-mono text-[10px] text-dim xl:text-left">
            public data via GitHub&apos;s API · private contributions not included
          </p>
        </section>
      </div>

      <footer className="relative mx-auto mt-10 flex w-full max-w-7xl flex-col items-center justify-center gap-2 text-center font-mono text-[11px] text-dim sm:flex-row sm:flex-wrap sm:gap-1.5">
        <span>
          built by <span className="text-muted">{SITE.author}</span> · github.com/Demi-Celestor · get yours →{" "}
          <span className="text-violet">{SITE.url.replace(/^https?:\/\//, "")}</span>
        </span>
        <ArrowRight className="h-3 w-3" aria-hidden />
      </footer>
    </main>
  );
}
