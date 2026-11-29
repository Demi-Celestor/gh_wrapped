"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { WrappedData } from "@/types/wrapped";
import Leaderboard from "@/components/ui/Leaderboard";

const ACCENT = "#a371f7"; // violet (round 2)

/** Scene 6 — The Rankings. Top 5 repos slide in like a leaderboard. */
export default function Scene06Rankings({ data }: { data: WrappedData }) {
  const reduced = useReducedMotion();

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-y-auto px-5 py-8">
      <div className="flex w-full max-w-md flex-col items-center">
        <motion.p
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-mono text-xs uppercase tracking-[0.25em] text-muted"
        >
          where the commits went
        </motion.p>

        {data.topRepos.length > 0 ? (
          <>
            <div className="mt-6 w-full">
              <Leaderboard repos={data.topRepos} accent={ACCENT} />
            </div>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: reduced ? 0 : 1.6 }}
              className="mt-6 font-mono text-[11px] text-dim"
            >
              ranked by this year&apos;s commits · {data.year} edition
            </motion.p>
          </>
        ) : (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-8 max-w-sm text-center text-sm leading-relaxed text-muted"
          >
            You committed everywhere but home base — every push lived in
            someone else&apos;s repo. A mercenary. We respect it.
          </motion.p>
        )}
      </div>
    </div>
  );
}
