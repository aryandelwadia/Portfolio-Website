"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RoomFocus } from "@/components/three/HeroRoomScene";
import { useAutoFlight } from "@/hooks/useAutoFlight";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { usePortfolioReady } from "@/hooks/usePortfolioReady";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { HeroCopy } from "@/sections/hero/HeroCopy";
import { HeroRoom } from "@/sections/hero/HeroRoom";

/** Screens of scrolling from the opening view until the camera is in open space. */
const FLIGHT_SCREENS = 1.5;
/** Where the automatic trip lands: just past the top of About, with its intro lit. */
const LANDING_SCREENS = 2.6;

const ramp = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/**
 * Desktop: the stage is pinned for 2.5 screens. One small scroll flies the camera out of
 * the window into space, and About overlaps the last screen so its Earth rises
 * over the same stars. Phones and reduced motion get an ordinary section.
 */
export function HeroSection() {
  const [focus, setFocus] = useState<RoomFocus>(null);
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const reduced = useReducedMotion();
  const cinematic = isDesktop && !reduced;
  const ready = usePortfolioReady();
  useAutoFlight(cinematic && ready, LANDING_SCREENS);

  const sectionRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  /** 0 = opening view, 1 = open space, above 1 = drifting while Earth rises. */
  const flight = useRef(0);

  const update = useCallback(() => {
    const section = sectionRef.current;
    if (!section) return;
    const travelled = -section.getBoundingClientRect().top / window.innerHeight;
    const progress = cinematic ? Math.max(0, travelled / FLIGHT_SCREENS) : 0;
    flight.current = progress;
    const chrome = 1 - ramp(0.02, 0.2, progress);
    section.style.setProperty("--hero-chrome", chrome.toFixed(3));
    section.style.setProperty("--hero-still", (1 - ramp(0.45, 0.95, progress)).toFixed(3));
    section.style.setProperty("--hero-space", ramp(0.7, 1, progress).toFixed(3));
    section.style.setProperty("--hero-shade", (1 - ramp(0.9, 1.1, progress)).toFixed(3));
    if (copyRef.current) copyRef.current.style.visibility = chrome < 0.02 ? "hidden" : "";
    if (progress > 0.04) setFocus(null);
  }, [cinematic]);

  useEffect(() => {
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative w-full scroll-mt-28 md:motion-safe:-mt-[88px] md:motion-safe:h-[350vh]"
    >
      <div className="relative min-h-[calc(100svh-5rem)] w-full overflow-hidden md:motion-safe:sticky md:motion-safe:top-0 md:motion-safe:h-screen">
        <HeroRoom focus={focus} onFocusChange={setFocus} flight={flight} />
        <div ref={copyRef} className="pointer-events-none relative h-full opacity-[var(--hero-chrome,1)]">
          <HeroCopy hidden={focus !== null} />
        </div>
      </div>
    </section>
  );
}
