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
 * 1) Black stage sticks (CSS sticky; grows with content on small screens)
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
  const panelRef = useRef<HTMLDivElement>(null);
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
    const panel = panelRef.current;
    const stage = stageRef.current;
    if (!runway || !panel || !stage) return;

    const items = Array.from(stage.querySelectorAll<HTMLElement>("[data-pin-item]"));
    const targets = items.length > 0 ? items : [stage];
    const scrollExtra = Math.max(
      PIN_SCROLL_MIN,
      PIN_SCROLL_BASE + targets.length * PIN_SCROLL_PER_ITEM,
    );

    // Runway = sticky panel height + pin scroll distance (panel may exceed 100vh on mobile)
    const sizeRunway = () => {
      const panelH = panel.offsetHeight;
      const extraPx = (scrollExtra / 100) * window.innerHeight;
      runway.style.height = `${panelH + extraPx}px`;
    };
    sizeRunway();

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

    const refresh = () => {
      sizeRunway();
      ScrollTrigger.refresh();
    };
    requestAnimationFrame(refresh);
    const t = window.setTimeout(refresh, 100);

    const ro = new ResizeObserver(refresh);
    ro.observe(panel);
    window.addEventListener("resize", refresh);

    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", refresh);
      ro.disconnect();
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
        Panel grows with content on small screens. Negative sticky top
        (calc) lets a taller-than-viewport panel scroll through while pinned.
      */}
      <div ref={runwayRef} className="relative w-full" style={{ height: "160vh" }}>
        <div
          ref={panelRef}
          className="sticky top-[calc(100vh-100%)] z-10 flex min-h-screen w-full items-start bg-[var(--bg)] py-8 sm:py-10 lg:top-0 lg:h-screen lg:min-h-0 lg:items-center lg:overflow-hidden lg:py-0"
        >
          <div ref={stageRef} className="w-full">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
