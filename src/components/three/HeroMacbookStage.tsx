"use client";

import dynamic from "next/dynamic";
import { motion } from "motion/react";
import { usePortfolioReady } from "@/hooks/usePortfolioReady";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

const HeroMacbook = dynamic(() => import("@/components/three/HeroMacbook"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-36 w-56 rounded-xl bg-[var(--ink)]/[0.04]" />
    </div>
  ),
});

export function HeroMacbookStage({ className }: { className?: string }) {
  const reduced = useReducedMotion();
  const ready = usePortfolioReady();
  const play = reduced || ready;

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, scale: 0.96, y: 16 }}
      animate={play ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.96, y: 16 }}
      transition={{ delay: play ? 0.4 : 0, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "pointer-events-none relative aspect-[5/4] w-full max-w-[440px]",
        className,
      )}
      aria-hidden
    >
      <HeroMacbook />
    </motion.div>
  );
}
