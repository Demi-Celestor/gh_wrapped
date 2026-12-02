"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle2, Github, LogOut, XCircle } from "lucide-react";
import { SITE } from "@/lib/site";

/**
 * /auth — the sign-in page.
 *  - shows GitHub OAuth button when configured (checks via the start route)
 *  - graceful degrade: friendly explanation when not configured
 *  - shows success/error states after the OAuth callback redirect
 */
function AuthInner() {
  const router = useRouter();
  const search = useSearchParams();
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const success = search.get("success") === "1";
  const error = search.get("error");

  useEffect(() => {
    // Probe the start route: 503 = not configured, 307/redirect = configured.
    fetch("/api/auth/github", { redirect: "manual" })
      .then((r) => setConfigured(r.status !== 503))
      .catch(() => setConfigured(false));
  }, []);

  async function signOut() {
    setSigningOut(true);
    await fetch("/api/auth/signout").catch(() => {});
    router.refresh();
    setTimeout(() => router.push("/"), 400);
  }

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-6 py-10">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 50% at 50% 0%, rgba(163,113,247,0.14), transparent 70%)",
        }}
      />
      <div className="relative w-full max-w-sm rounded-2xl border border-edge bg-panel p-6 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-edge bg-panel2">
          <Github className="h-6 w-6 text-muted" aria-hidden />
        </div>
        <h1 className="font-display text-xl font-semibold">
          {success ? "You're signed in." : "Sign in with GitHub"}
        </h1>

        {success ? (
          <>
            <p className="mt-2 flex items-center justify-center gap-2 text-sm text-ggreen">
              <CheckCircle2 className="h-4 w-4" aria-hidden />
              private contributions unlocked for this session
            </p>
            <p className="mt-2 text-sm text-muted">
              Unwrap your year — your numbers now include private commits.
            </p>
            <Link
              href="/"
              className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-xl bg-violet font-display font-semibold text-ink transition hover:brightness-110"
            >
              Unwrap my year
            </Link>
            <button
              onClick={signOut}
              disabled={signingOut}
              className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-edge bg-panel2 font-display text-sm text-muted transition hover:text-fg disabled:opacity-60"
            >
              <LogOut className="h-4 w-4" aria-hidden />
              {signingOut ? "signing out…" : "Sign out"}
            </button>
          </>
        ) : error ? (
          <>
            <p className="mt-2 flex items-center justify-center gap-2 text-sm text-gred">
              <XCircle className="h-4 w-4" aria-hidden />
              sign-in failed ({error.replace(/_/g, " ")})
            </p>
            <p className="mt-2 text-sm text-muted">
              You can retry — or keep using the site anonymously, it works fine.
            </p>
            <div className="mt-5 flex gap-2">
              <a
                href="/api/auth/github"
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-violet font-display font-semibold text-ink"
              >
                <Github className="h-4 w-4" aria-hidden />
                Retry
              </a>
              <Link
                href="/"
                className="inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-edge font-display text-sm text-muted"
              >
                Continue anon
              </Link>
            </div>
          </>
        ) : configured === null ? (
          <p className="mt-3 font-mono text-xs text-dim">checking…</p>
        ) : configured ? (
          <>
            <p className="mt-2 text-sm text-muted">
              Unlocks your private contribution counts for one hour. No
              long-term token storage — the session cookie expires and is
              never written to disk on our side.
            </p>
            <a
              href="/api/auth/github"
              className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-violet font-display font-semibold text-ink transition hover:brightness-110"
            >
              <Github className="h-5 w-5" aria-hidden />
              Continue with GitHub
            </a>
          </>
        ) : (
          <>
            <p className="mt-2 text-sm text-muted">
              Sign-in isn&apos;t configured on this instance yet — the site runs
              perfectly on public data in the meantime.
            </p>
            <Link
              href="/"
              className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-xl bg-violet font-display font-semibold text-ink transition hover:brightness-110"
            >
              Back to unwrapping
            </Link>
          </>
        )}

        <p className="mt-4 font-mono text-[10px] text-dim">
          {SITE.name} · private contributions not included when anonymous
        </p>
      </div>
    </main>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={null}>
      <AuthInner />
    </Suspense>
  );
}
