"use client";

import { cn } from "@/lib/cn";

type MarqueeTrackProps = {
  children: React.ReactNode;
  /** `fast` matches the menu modal watermark speed. */
  speed?: "slow" | "fast";
  /** Default leftward; `reverse` runs rightward (L→R). */
  direction?: "forward" | "reverse";
  /** Optional override in seconds (higher = slower). */
  duration?: number;
  className?: string;
  paused?: boolean;
};

/**
 * Shared infinite horizontal track used by the menu watermark and tech strip.
 */
export function MarqueeTrack({
  children,
  speed = "slow",
  direction = "forward",
  duration,
  className,
  paused = false,
}: MarqueeTrackProps) {
  const trackClass =
    direction === "reverse"
      ? speed === "fast"
        ? "marquee-track-reverse-fast"
        : "marquee-track-reverse"
      : speed === "fast"
        ? "marquee-track-fast"
        : "marquee-track";

  return (
    <div
      className={cn("flex w-max items-center", trackClass, paused && "is-paused", className)}
      style={duration ? { animationDuration: `${duration}s` } : undefined}
    >
      {children}
    </div>
  );
}
