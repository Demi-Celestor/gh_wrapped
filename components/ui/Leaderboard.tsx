"use client";

import { motion } from "framer-motion";
import { Crown, GitBranch, Star } from "lucide-react";
import type { TopRepo } from "@/types/wrapped";

/**
 * Top-5 repo leaderboard. Rows slide in like a leaderboard; #1 gets the
 * crown treatment (ring, glow, crown icon, spring pop).
 */
export default function Leaderboard({
  repos,
  accent,
}: {
  repos: TopRepo[];
  accent: string;
}) {
  // Show best first, stagger #5→#1 so the winner lands last with the crown.
  const ordered = [...repos].reverse();

  return (
    <ol className="flex w-full max-w-md flex-col gap-2">
      {ordered.map((repo, displayIdx) => {
        const rank = repos.length - displayIdx; // original rank
        const isKing = rank === 1;
        const delay = displayIdx * 0.14 + (isKing ? 0.35 : 0);
        return (
          <motion.li
            key={`${repo.owner}/${repo.name}`}
            initial={{ opacity: 0, x: 56 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              delay,
              duration: 0.45,
              type: isKing ? "spring" : "tween",
              stiffness: 260,
              damping: 22,
              ease: "easeOut",
            }}
            className={`flex items-center gap-3 rounded-xl border bg-panel/80 px-3 py-2.5 backdrop-blur-sm ${
              isKing ? "p-[1px]" : ""
            }`}
            style={
              isKing
                ? { border: "1px solid transparent", background: `linear-gradient(#161b22,#161b22) padding-box, linear-gradient(135deg, ${accent}, #30363d) border-box` }
                : undefined
            }
          >
            <span
              className="w-6 shrink-0 text-center font-mono text-sm"
              style={{ color: isKing ? accent : "#6e7681" }}
            >
              {rank}
            </span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={repo.avatar}
              alt=""
              width={28}
              height={28}
              loading="lazy"
              className="h-7 w-7 shrink-0 rounded-md"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span
                  className="truncate font-mono text-sm"
                  style={{ color: isKing ? "#e6edf3" : "#c9d1d9" }}
                >
                  {repo.name}
                </span>
                <span className="shrink-0 font-mono text-xs text-dim">
                  /{repo.owner}
                </span>
                {isKing && (
                  <motion.span
                    initial={{ scale: 0, rotate: -30 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: delay + 0.3, type: "spring", stiffness: 300, damping: 15 }}
                    className="ml-auto shrink-0"
                    style={{ color: accent }}
                  >
                    <Crown className="h-4 w-4" aria-label="top repo" />
                  </motion.span>
                )}
              </div>
              <div className="mt-0.5 flex items-center gap-3 text-xs text-muted">
                <span className="flex items-center gap-1">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: repo.color }}
                    aria-hidden
                  />
                  {repo.language}
                </span>
                <span className="flex items-center gap-1 tabular-nums">
                  <Star className="h-3 w-3" aria-hidden />
                  {repo.stars.toLocaleString("en-US")}
                </span>
              </div>
            </div>
            <div className="shrink-0 text-right">
              <div className="font-display text-base font-semibold tabular-nums">
                {repo.count.toLocaleString("en-US")}
              </div>
              <div className="flex items-center justify-end gap-0.5 font-mono text-[10px] uppercase tracking-wide text-dim">
                <GitBranch className="h-2.5 w-2.5" aria-hidden />cmts
              </div>
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}
