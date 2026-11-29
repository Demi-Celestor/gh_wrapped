"use client";

import { motion } from "framer-motion";
import type { WrappedData } from "@/types/wrapped";

const ACCENT = "#3fb950";

/** Zero-activity variant — brand-new account, empty calendar */
export default function SceneZero({ data }: { data: WrappedData }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center px-6">
      <div className="flex w-full max-w-md flex-col items-center text-center">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted">
          {data.year} · {data.totalContributions} contributions
        </p>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 220, damping: 20 }}
          className="mt-3 font-display font-bold leading-[1.05] tracking-tight"
          style={{ color: ACCENT, fontSize: "clamp(2.2rem, 10vw, 4rem)" }}
        >
          Chapter 1 awaits.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-4 max-w-sm text-balance text-sm leading-relaxed text-muted"
        >
          Every legend starts with an empty calendar. {data.year} is blank —
          your first commit is out there, waiting to happen.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="mt-8 w-full max-w-xs rounded-xl border border-edge bg-panel px-4 py-3 text-left font-mono text-xs leading-relaxed"
        >
          <span className="text-dim">$</span>{" "}
          <span className="text-fg">git commit -m</span>{" "}
          <span style={{ color: ACCENT }}>&quot;begin again&quot;</span>
          <span className="ml-1 inline-block h-3.5 w-[7px] translate-y-[2px] animate-pulse bg-fg/70" />
        </motion.div>
      </div>
    </div>
  );
}
