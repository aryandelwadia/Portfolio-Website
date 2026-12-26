"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  SIGNATURE_ASPECT,
  SIGNATURE_GLYPHS,
  SIGNATURE_VIEWBOX,
} from "@/components/effects/signaturePaths";
import { cn } from "@/lib/cn";
import { enterPortfolio, heroLoaded, heroProgress, subscribeHeroLoad } from "@/lib/heroLoad";
import { heroFont } from "@/sections/hero/heroFont";

/**
 * The hero's own view, rendered with its lamps coming on in turn: window only, desk, reading
 * corner, bedsides, then the ceiling, which is the hero itself. `at` is the percentage that
 * switches each one on.
 */
const LIGHTS = [
  { src: "/models/room/wake-0.webp", at: 0 },
  { src: "/models/room/wake-1.webp", at: 25 },
  { src: "/models/room/wake-2.webp", at: 50 },
  { src: "/models/room/wake-3.webp", at: 75 },
  { src: "/models/room/poster.webp", at: 100 },
] as const;

/** Percent per second: slow enough to see each lamp, and never quite still near the target. */
const FASTEST = 62;
const SLOWEST = 10;
/** Let the visitor in with the still picture if nothing at all arrives for this long. */
const STALL_MS = 20000;
const CLIP_PAD = 6;

const SCROLL_KEYS = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "]);

/** loading, then "lit" (100, ceiling on), "open" (page revealed underneath), "gone". */
type Phase = "loading" | "lit" | "open" | "gone";

/** The room lights up as the hero loads. It reaches 100 when the hero is drawn behind it. */
export function PageLoader() {
  const [phase, setPhase] = useState<Phase>("loading");
  const [lit, setLit] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const numberRef = useRef<HTMLSpanElement>(null);
  const clipRefs = useRef<(SVGRectElement | null)[]>([]);

  useEffect(() => {
    if (rootRef.current) rootRef.current.style.animation = "none";
    // Pages without the hero, such as the 404, have nothing to wait for.
    if (!document.getElementById("home")) {
      enterPortfolio();
      setPhase("gone");
      return;
    }

    let stall = 0;
    const watch = () => {
      window.clearTimeout(stall);
      stall = window.setTimeout(heroLoaded, STALL_MS);
    };
    watch();
    const unsubscribe = subscribeHeroLoad(watch);

    let shown = 0;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const delta = Math.min((now - last) / 1000, 0.05);
      last = now;
      const target = heroProgress();
      const speed = Math.min(FASTEST, Math.max(SLOWEST, (target - shown) * 4));
      shown = Math.min(target, shown + speed * delta);

      const percent = Math.floor(shown);
      if (numberRef.current) numberRef.current.textContent = String(percent);
      rootRef.current?.setAttribute("aria-valuenow", String(percent));
      setLit(LIGHTS.filter((light) => shown >= light.at).length - 1);
      const pen = (shown / 100) * SIGNATURE_GLYPHS.length;
      SIGNATURE_GLYPHS.forEach((glyph, index) => {
        const drawn = Math.min(1, Math.max(0, pen - index));
        const width = (glyph.maxX - glyph.minX + CLIP_PAD * 2) * drawn;
        clipRefs.current[index]?.setAttribute("width", width.toFixed(1));
      });

      if (shown >= 100) setPhase("lit");
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(stall);
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (phase === "loading" || phase === "gone") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(
      () => {
        if (phase === "lit") enterPortfolio();
        setPhase(phase === "lit" ? "open" : "gone");
      },
      reduced ? 150 : phase === "lit" ? 1000 : 700,
    );
    return () => window.clearTimeout(timer);
  }, [phase]);

  // Hold the page still without hiding the scrollbar, which would shift the picture.
  const holding = phase === "loading" || phase === "lit";
  useEffect(() => {
    if (!holding) return;
    const block = (event: Event) => {
      if (event instanceof KeyboardEvent && !SCROLL_KEYS.has(event.key)) return;
      if (event instanceof WheelEvent && event.ctrlKey) return;
      if (event.cancelable) event.preventDefault();
      event.stopImmediatePropagation();
    };
    const options = { passive: false, capture: true } as const;
    const events = ["wheel", "touchmove", "keydown"] as const;
    events.forEach((name) => window.addEventListener(name, block, options));
    return () => events.forEach((name) => window.removeEventListener(name, block, options));
  }, [holding]);

  if (phase === "gone") return null;

  return (
    <div
      ref={rootRef}
      role="progressbar"
      aria-label="Loading"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      className={cn(
        "page-loader fixed inset-0 z-[200] overflow-hidden bg-black transition-opacity duration-700 ease-out motion-reduce:duration-150",
        phase === "open" && "pointer-events-none opacity-0",
      )}
    >
      {/* Same box and crop as the hero, so the picture stays put when the loader leaves. */}
      <div className="absolute inset-x-0 top-[76px] h-[calc(100svh-5rem)] overflow-hidden md:top-[88px] md:motion-safe:top-0 md:motion-safe:h-screen">
        {LIGHTS.map((light, index) => (
          <Image
            key={light.src}
            src={light.src}
            alt=""
            fill
            priority={index === 0 || index === LIGHTS.length - 1}
            loading={index === 0 || index === LIGHTS.length - 1 ? undefined : "eager"}
            sizes="(max-width: 767px) 170vh, 100vw"
            className={cn(
              "object-cover object-[38%_50%] transition-opacity duration-[900ms] ease-out motion-reduce:transition-none md:object-center",
              index <= lit ? "opacity-100" : "opacity-0",
            )}
          />
        ))}
        <div className="absolute inset-x-0 top-0 hidden h-40 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.82),rgba(0,0,0,0))] md:motion-safe:block" />
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.92)_0%,rgba(0,0,0,0.6)_20%,rgba(0,0,0,0.12)_40%,rgba(0,0,0,0)_54%)]" />

        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 mx-auto flex w-full max-w-[1400px] items-end justify-between gap-6 px-5 pb-8 md:px-8 lg:px-10"
        >
          <p
            className={cn(
              heroFont.className,
              "overflow-hidden pr-[0.08em] text-[clamp(5.5rem,27vw,8rem)] leading-[0.86] tracking-[-0.05em] text-white md:text-[clamp(8rem,17vw,15rem)]",
            )}
          >
            <span
              ref={numberRef}
              className={cn(
                "block tabular-nums transition-transform delay-[350ms] duration-[650ms] ease-[cubic-bezier(0.7,0,0.84,0)] motion-reduce:transition-none",
                phase !== "loading" && "-translate-y-[110%] motion-reduce:translate-y-0",
              )}
            >
              0
            </span>
          </p>

          <svg
            viewBox={SIGNATURE_VIEWBOX}
            style={{ aspectRatio: SIGNATURE_ASPECT }}
            className={cn(
              "w-[clamp(8.5rem,38vw,11rem)] shrink-0 text-[#ffd9a8] transition-opacity delay-[350ms] duration-500 md:w-[clamp(13rem,21vw,19rem)]",
              phase !== "loading" && "opacity-0",
            )}
            fill="currentColor"
          >
            {SIGNATURE_GLYPHS.map((glyph, index) => (
              <g key={index}>
                <clipPath id={`loader-sign-${index}`}>
                  <rect
                    ref={(node) => {
                      clipRefs.current[index] = node;
                    }}
                    x={glyph.minX - CLIP_PAD}
                    y={glyph.minY - CLIP_PAD}
                    width={0}
                    height={glyph.maxY - glyph.minY + CLIP_PAD * 2}
                  />
                </clipPath>
                <path d={glyph.d} clipPath={`url(#loader-sign-${index})`} />
              </g>
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
}
