import Link from "next/link";
import { Github, ArrowLeft } from "lucide-react";

/** Branded 404 — every dead link is a free landing page. */
export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 50% at 50% 0%, rgba(163,113,247,0.14), transparent 70%)",
        }}
      />

      <p className="font-mono text-sm text-dim">404 · commit not found</p>

      <h1
        className="mt-4 font-display font-bold leading-[1.02] tracking-tight"
        style={{ fontSize: "clamp(2.4rem, 9vw, 4rem)" }}
      >
        This branch
        <br />
        <span className="text-violet">doesn&apos;t exist.</span>
      </h1>

      <p className="mt-4 max-w-sm text-balance text-muted">
        Whatever you were looking for was never pushed, deleted, or never
        existed in the first place. Sounds like a skill issue (ours, maybe).
      </p>

      <Link
        href="/"
        className="mt-8 inline-flex h-12 items-center gap-2 rounded-xl bg-violet px-6 font-display font-semibold text-ink transition hover:brightness-110 active:scale-[0.98]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Back to the main branch
      </Link>

      <p className="mt-10 flex items-center gap-2 font-mono text-xs text-dim">
        <Github className="h-3.5 w-3.5" aria-hidden />
        GHWrapped · your GitHub year, unwrapped
      </p>
    </main>
  );
}
