"use client";

import { useEffect, useRef, useState } from "react";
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
 * CSS animation pauses automatically while the track is off-screen.
 */
export function MarqueeTrack({
  children,
  speed = "slow",
  direction = "forward",
  duration,
  className,
  paused = false,
}: MarqueeTrackProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [offscreen, setOffscreen] = useState(false);

  useEffect(() => {
    const node = trackRef.current;
    if (!node) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        setOffscreen(!entry?.isIntersecting);
      },
      { rootMargin: "20% 0px", threshold: 0 },
    );

    io.observe(node);
    return () => io.disconnect();
  }, []);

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
      ref={trackRef}
      className={cn(
        "flex w-max items-center",
        trackClass,
        (paused || offscreen) && "is-paused",
        className,
      )}
      style={duration ? { animationDuration: `${duration}s` } : undefined}
    >
      {children}
    </div>
  );
}
