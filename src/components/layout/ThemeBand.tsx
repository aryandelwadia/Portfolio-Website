"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "lenis/react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

type Theme = "light" | "dark";

let registered = false;

/**
 * Pin scroll distance (viewport %). Higher = more scrolling while black is sticky.
 * Formula: max(PIN_SCROLL_MIN, PIN_SCROLL_BASE + itemCount * PIN_SCROLL_PER_ITEM)
 */
const PIN_SCROLL_BASE = 32;
const PIN_SCROLL_PER_ITEM = 14;
const PIN_SCROLL_MIN = 70;
/** Scrub lag — higher = softer/slower follow */
const PIN_SCRUB = 1.2;

/**
 * Full-bleed theme band.
 *
 * Dark + pin:
 * 1) 100vh black sticks (CSS sticky)
 * 2) data-pin-item pieces reveal one-by-one
 * 3) runway ends → whole stage scrolls away
 */
export function ThemeBand({
  theme,
  children,
  className,
  animate = true,
  sticky = false,
  pin = false,
}: {
  theme: Theme;
  children: React.ReactNode;
  className?: string;
  animate?: boolean;
  sticky?: boolean;
  pin?: boolean;
}) {
  const reduced = useReducedMotion();
  const lenis = useLenis();
  const rootRef = useRef<HTMLDivElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const play = Boolean(pin && animate && !reduced && theme === "dark");

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
          document.documentElement.dataset.surface = theme;
        }
      },
      { threshold: [0.35, 0.6], rootMargin: "-10% 0px -30% 0px" },
    );

    io.observe(node);
    return () => io.disconnect();
  }, [theme]);

  useEffect(() => {
    if (!play) return;
    if (!registered) {
      gsap.registerPlugin(ScrollTrigger);
      registered = true;
    }

    const runway = runwayRef.current;
    const stage = stageRef.current;
    if (!runway || !stage) return;

    const items = Array.from(stage.querySelectorAll<HTMLElement>("[data-pin-item]"));
    const targets = items.length > 0 ? items : [stage];
    const scrollExtra = Math.max(
      PIN_SCROLL_MIN,
      PIN_SCROLL_BASE + targets.length * PIN_SCROLL_PER_ITEM,
    );

    // 100vh sticky panel + extra scroll while stuck
    runway.style.height = `${100 + scrollExtra}vh`;

    gsap.set(targets, { autoAlpha: 0, y: 48 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: runway,
        start: "top top",
        end: "bottom bottom",
        scrub: PIN_SCRUB,
        invalidateOnRefresh: true,
      },
    });

    // Empty black beat, then one-by-one reveals
    tl.to({}, { duration: 0.35 });
    targets.forEach((item, index) => {
      tl.to(
        item,
        { autoAlpha: 1, y: 0, duration: 0.55, ease: "none" },
        index === 0 ? ">" : ">-0.1",
      );
    });
    // Guarantee every item is visible before the stage unsticks
    tl.to(targets, { autoAlpha: 1, y: 0, duration: 0.2, ease: "none" });
    tl.to({}, { duration: 0.25 });

    const onLenisScroll = () => ScrollTrigger.update();
    lenis?.on("scroll", onLenisScroll);

    const refresh = () => ScrollTrigger.refresh();
    requestAnimationFrame(refresh);
    const t = window.setTimeout(refresh, 100);

    return () => {
      window.clearTimeout(t);
      lenis?.off("scroll", onLenisScroll);
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [play, lenis]);

  if (!play) {
    return (
      <div
        ref={rootRef}
        data-theme={theme}
        className={cn(
          "theme-surface relative w-full bg-[var(--bg)]",
          sticky && "sticky top-0 z-0",
          !sticky && "z-[1]",
          className,
        )}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      data-theme={theme}
      className={cn("theme-surface relative z-10 w-full bg-[var(--bg)]", className)}
    >
      {/*
        Sticky needs a tall parent AND no overflow:hidden ancestor.
        Panel is exactly 100vh and sticks until the runway is scrolled through.
      */}
      <div ref={runwayRef} className="relative w-full" style={{ height: "160vh" }}>
        <div
          className="sticky top-0 z-10 flex h-screen w-full items-center overflow-y-auto bg-[var(--bg)]"
          style={{ height: "100vh" }}
        >
          <div ref={stageRef} className="w-full">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
