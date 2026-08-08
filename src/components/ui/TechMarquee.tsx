"use client";

import { useState } from "react";
import { techStack } from "@/constants/portfolio";
import { MarqueeTrack } from "@/components/ui/MarqueeTrack";
import { cn } from "@/lib/cn";

const LOOP_COPIES = 2;

/**
 * Infinite revolving tech strip — reuses the menu modal marquee track.
 */
export function TechMarquee({ className = "" }: { className?: string }) {
  const [paused, setPaused] = useState(false);
  const sequence = techStack;

  return (
    <div
      aria-label="Tools"
      className={cn("marquee relative overflow-hidden py-4 sm:py-6", className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-[1] w-16 bg-gradient-to-r from-black to-transparent sm:w-24"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 z-[1] w-16 bg-gradient-to-l from-black to-transparent sm:w-24"
      />

      <MarqueeTrack
        speed="fast"
        paused={paused}
        className="gap-3 px-4 sm:gap-4 md:gap-5"
      >
        {Array.from({ length: LOOP_COPIES }, (_, copy) => (
          <div key={copy} className="flex items-center gap-3 sm:gap-4 md:gap-5">
            {sequence.map((tech) => (
              <a
                key={`${tech.name}-${copy}`}
                href={tech.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-2.5 rounded-full border border-[var(--border)] bg-[var(--panel)] px-4 py-2.5 font-display text-xs font-semibold tracking-tight text-[var(--ink)] transition hover:border-[var(--accent)]/40 hover:bg-[var(--bg-elevated)] sm:gap-3 sm:px-5 sm:py-3 sm:text-sm"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={tech.icon}
                  alt=""
                  width={20}
                  height={20}
                  className="size-4 object-contain sm:size-5"
                  loading="lazy"
                  decoding="async"
                />
                {tech.name}
              </a>
            ))}
          </div>
        ))}
      </MarqueeTrack>
    </div>
  );
}
