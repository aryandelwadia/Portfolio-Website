"use client";

import { cn } from "@/lib/cn";

type MarqueeTrackProps = {
  children: React.ReactNode;
  /** `fast` matches the menu modal watermark speed. */
  speed?: "slow" | "fast";
  className?: string;
  paused?: boolean;
};

/**
 * Shared infinite horizontal track used by the menu watermark and tech strip.
 */
export function MarqueeTrack({
  children,
  speed = "slow",
  className,
  paused = false,
}: MarqueeTrackProps) {
  return (
    <div
      className={cn(
        "flex w-max items-center",
        speed === "fast" ? "marquee-track-fast" : "marquee-track",
        paused && "is-paused",
        className,
      )}
    >
      {children}
    </div>
  );
}
