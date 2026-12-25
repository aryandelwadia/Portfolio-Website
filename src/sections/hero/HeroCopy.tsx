"use client";

import { Archivo_Black } from "next/font/google";
import { motion } from "motion/react";
import { profile } from "@/constants/portfolio";
import { usePortfolioReady } from "@/hooks/usePortfolioReady";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

const heroFont = Archivo_Black({
  subsets: ["latin"],
  weight: "400",
});

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const LINES = ["Crafting code", "into experiences"] as const;

export function HeroCopy({ hidden = false }: { hidden?: boolean }) {
  const reduced = useReducedMotion();
  const ready = usePortfolioReady();
  const play = reduced || ready;

  return (
    <div
      inert={hidden}
      className={cn(
        "pointer-events-none relative z-10 mx-auto flex min-h-[calc(100svh-5rem)] w-full max-w-[1400px] md:motion-safe:min-h-screen flex-col justify-end px-5 pb-8 pt-16 transition-opacity duration-500 md:px-8 lg:px-10",
        hidden && "opacity-0",
      )}
    >
      <div className="flex w-full flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
        <h1
          className={`${heroFont.className} uppercase leading-[0.9] tracking-[-0.04em] text-white text-[clamp(1.45rem,8.1vw,3.6rem)] md:text-[clamp(3.4rem,6.3vw,5.9rem)]`}
        >
          <span className="sr-only">
            Aryan Delawadia, full-stack software developer. Crafting code into experiences.
          </span>
          <span aria-hidden>
            {LINES.map((line, index) => (
              <span key={line} className="block overflow-hidden whitespace-nowrap">
                <motion.span
                  className="block will-change-transform"
                  initial={reduced ? false : { y: "110%" }}
                  animate={play ? { y: "0%" } : { y: "110%" }}
                  transition={{
                    duration: reduced ? 0 : 1.4,
                    delay: reduced ? 0 : 0.2 + index * 0.16,
                    ease: EASE,
                  }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </span>
        </h1>

        <motion.div
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={play ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          transition={{ duration: reduced ? 0 : 1.1, delay: reduced ? 0 : 0.6, ease: EASE }}
          className="shrink-0 lg:pb-1.5"
        >
          <p className="text-[15px] leading-relaxed text-white/85">
            <span className="font-semibold text-white">{profile.name}</span>
            <br />
            Full-stack {profile.role.toLowerCase()}, {profile.location}
          </p>
          <div className="pointer-events-auto mt-4 flex gap-3">
            <a
              href="#projects"
              className="inline-flex h-11 items-center rounded-full bg-white px-5 text-sm font-semibold text-black transition-colors hover:bg-white/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              View work
            </a>
            <a
              href="#contact"
              className="inline-flex h-11 items-center rounded-full border border-white/35 bg-black/30 px-5 text-sm font-medium text-white transition-colors hover:border-white/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              Contact
            </a>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
