"use client";

import { useState } from "react";
import { techStack } from "@/constants/portfolio";
import { cn } from "@/lib/cn";

const LOOP_COPIES = 4;

/**
 * Infinite revolving tech strip with brand logos from Simple Icons CDN.
 * Content is repeated so the strip stays dense before the loop resets.
 */
export function TechMarquee({ className = "" }: { className?: string }) {
  const items = Array.from({ length: LOOP_COPIES }, () => techStack).flat();
  const [paused, setPaused] = useState(false);

  return (
    <div
      aria-label="Tools"
      className={cn("marquee overflow-hidden py-3 sm:py-5", className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <div className={cn("marquee-track gap-3 px-4 sm:gap-5 md:gap-6", paused && "is-paused")}>
        {items.map((tech, index) => (
          <a
            key={`${tech.name}-${index}`}
            href={tech.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/12 bg-white/[0.06] px-4 py-2 font-display text-xs font-semibold tracking-tight text-[var(--ink)] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] backdrop-blur-md transition hover:border-white/25 hover:bg-white/[0.1] hover:text-[var(--ink)] sm:gap-2.5 sm:px-5 sm:py-2.5 sm:text-sm md:px-6 md:py-3 md:text-base"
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
    </div>
  );
}
