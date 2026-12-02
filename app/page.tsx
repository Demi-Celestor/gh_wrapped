import { ArrowRight, Flame, Github, Swords } from "lucide-react";
import UsernameForm from "@/components/UsernameForm";
import LiveCounter from "@/components/LiveCounter";
import HeatmapBackdrop from "@/components/HeatmapBackdrop";
import { HomeEntrance, HomeSpotlightPanel, HomeTierCard } from "@/components/HomeMotion";
import { SITE, defaultYear } from "@/lib/site";
import { TIERS } from "@/lib/tiers";

/** Famous devs for instant one-tap demos. */
const FAMOUS = [
  { login: "torvalds", name: "Linus" },
  { login: "gaearon", name: "Dan" },
  { login: "sindresorhus", name: "Sindre" },
  { login: "antfu", name: "Anthony" },
  { login: "yyx990803", name: "Evan" },
  { login: "kentcdodds", name: "Kent" },
] as const;

export default function LandingPage() {
  const year = defaultYear();

  return (
    <main className="relative flex min-h-dvh flex-col overflow-x-hidden px-5 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-8">
      {/* Keep the launch-edition heatmap, but let the content use the full canvas. */}
      <HeatmapBackdrop />

      <div className="relative mx-auto grid w-full max-w-7xl flex-1 items-center gap-10 py-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10 xl:gap-14">
        {/* Hero and all entry points. */}
        <HomeEntrance className="w-full" delay={0.08}>
        <section className="mx-auto flex w-full max-w-2xl flex-col items-center text-center lg:mx-0 lg:items-start lg:text-left">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-edge bg-panel px-3 py-1 font-mono text-xs text-muted">
            <Github className="h-3.5 w-3.5" aria-hidden />
            {SITE.name} · {year} edition
          </div>

          <h1 className="font-display text-[clamp(2.7rem,5.2vw,4.7rem)] font-bold leading-[0.98] tracking-tight">
            <span className="block">Your GitHub year,</span>
            <span className="block text-violet">unwrapped.</span>
          </h1>

          <p className="mt-5 max-w-xl text-balance text-base leading-relaxed text-muted sm:text-lg">
            Type a username. Get the story — every streak, every language, every
            contribution. Then flex your tier card.
          </p>

          <LiveCounter className="mt-4" />

          <div className="mt-7 w-full max-w-2xl">
            <UsernameForm />
          </div>

          <a
            href="/battle"
            className="ghw-ripple-host group mt-4 flex w-full max-w-2xl items-center justify-between gap-3 rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-left transition-[transform,border-color,background-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-gold/75 hover:bg-gold/15 hover:shadow-[0_10px_32px_rgba(227,179,65,0.10)] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
          >
            <span className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold/20 text-gold transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-110">
                <Swords className="h-4 w-4" aria-hidden />
              </span>
              <span>
                <span className="block font-display text-sm font-bold text-gold">battle mode</span>
                <span className="block font-mono text-[10px] text-dim">
                  you vs a rival · six categories · one winner
                </span>
              </span>
            </span>
            <span className="font-mono text-xs text-gold/70 transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </a>

          <div className="mt-6 w-full max-w-2xl">
            <p className="mb-2.5 flex items-center justify-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-dim lg:justify-start">
              <Flame className="h-3 w-3 text-gold" aria-hidden />
              unwrap a legend
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 lg:justify-start">
              {FAMOUS.map((f) => (
                <a
                  key={f.login}
                  href={`/wrapped/${f.login}`}
                  className="group flex items-center gap-2 rounded-full border border-edge bg-panel/70 py-1 pl-1 pr-3 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-violet/60 hover:shadow-[0_6px_20px_rgba(163,113,247,0.12)] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
                  aria-label={`Unwrap ${f.name} (${f.login})`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`https://avatars.githubusercontent.com/${f.login}?s=40`}
                    alt=""
                    loading="lazy"
                    width={26}
                    height={26}
                    className="h-[26px] w-[26px] rounded-full border border-edge object-cover"
                  />
                  <span className="font-mono text-xs text-muted transition group-hover:text-fg">
                    {f.login}
                  </span>
                </a>
              ))}
            </div>
          </div>

          <p className="mt-6 flex items-center gap-1.5 font-mono text-[11px] text-dim">
            <span className="h-px w-6 bg-edge" />
            public GitHub data · your year in code
          </p>
        </section>
        </HomeEntrance>

        {/* Rank showcase: the same design as the live GitHub version, expanded for v2. */}
        <HomeEntrance className="relative mx-auto w-full max-w-2xl lg:max-w-none" delay={0.24}>
        <section className="relative mx-auto w-full max-w-2xl lg:max-w-none">
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-8 rounded-[36px] opacity-60 blur-2xl"
            style={{
              background:
                "radial-gradient(60% 60% at 50% 45%, rgba(163,113,247,0.12), transparent 75%)",
            }}
          />

          <HomeSpotlightPanel className="relative overflow-hidden rounded-[28px] border border-edge bg-panel/55 p-5 shadow-2xl shadow-black/20 backdrop-blur-sm sm:p-7 lg:p-6 xl:p-8">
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
                  <HomeTierCard
                    key={t.id}
                    href="/wrapped/demo"
                    index={i}
                    accent={t.accent}
                    className="group relative flex min-h-[138px] min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-edge bg-ink/65 p-4 text-left transition-colors duration-300 hover:bg-panel sm:min-h-[158px]"
                    style={{ boxShadow: `inset 0 -22px 36px -28px ${t.accent}88` }}
                    ariaLabel={`${t.name} tier — ${t.min.toLocaleString("en-US")}+ contributions, ${t.rarity}`}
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
                  </HomeTierCard>
                ))}
              </div>

              <div className="mt-5 flex flex-col gap-3 border-t border-edge pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="font-mono text-[10px] leading-relaxed text-dim">
                  holo tier card unlocked at the end of every story · downloadable
                </p>
                <a
                  href="/wrapped/demo"
                  className="group/demo inline-flex items-center gap-2 whitespace-nowrap font-mono text-xs text-violet transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet/70"
                >
                  watch the demo <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/demo:translate-x-1" aria-hidden />
                </a>
              </div>
            </div>
          </HomeSpotlightPanel>

          <p className="mt-4 text-center font-mono text-[10px] text-dim lg:text-left">
            public data via GitHub&apos;s API · private contributions not included
          </p>
        </section>
        </HomeEntrance>
      </div>

      <footer className="relative mx-auto mt-8 flex w-full max-w-7xl flex-col items-center justify-center gap-2 text-center font-mono text-[11px] text-dim sm:flex-row sm:flex-wrap sm:gap-1.5">
        <span>
          built by <span className="text-muted">{SITE.author}</span> ·{" "}
          <a
            href={SITE.github}
            target="_blank"
            rel="noreferrer"
            className="text-violet transition hover:text-fg"
          >
            github.com/Demi-Celestor
          </a>
        </span>
      </footer>
    </main>
  );
}
