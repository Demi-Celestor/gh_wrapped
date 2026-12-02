"use client";

import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import CountUp from "@/components/ui/CountUp";

/**
 * "N wrappeds generated this season" — live social proof from the Upstash
 * counter (/api/stats → wrapped:total). Renders nothing if the stats API
 * is unavailable or the counter hasn't started, so the landing is clean
 * on fresh deploys and in local dev.
 */
export default function LiveCounter({ className = "" }: { className?: string }) {
  const [total, setTotal] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((body) => {
        if (cancelled || typeof body?.wrappedTotal !== "number") return;
        setTotal(body.wrappedTotal);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (total === null || total < 1) return null;

  return (
    <p
      className={`inline-flex items-center gap-2 rounded-full border border-edge bg-panel/70 px-3 py-1 font-mono text-xs text-muted ${className}`}
    >
      <Users className="h-3.5 w-3.5 text-violet" aria-hidden />
      <CountUp value={total} duration={1200} className="font-bold text-fg" />
      wrappeds generated this season
    </p>
  );
}
