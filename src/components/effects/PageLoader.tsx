"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

function useLoadProgress(enabled: boolean) {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setProgress(100);
      setDone(true);
      return;
    }

    let cancelled = false;
    let target = 8;
    let current = 0;
    let raf = 0;

    const tick = () => {
      if (cancelled) return;
      current += (target - current) * 0.08;
      if (Math.abs(target - current) < 0.15) current = target;
      setProgress(Math.min(100, Math.round(current)));
      if (current < 100 || target < 100) {
        raf = requestAnimationFrame(tick);
      } else {
        setProgress(100);
        window.setTimeout(() => {
          if (!cancelled) setDone(true);
        }, 280);
      }
    };

    const bump = (value: number) => {
      target = Math.max(target, Math.min(100, value));
    };

    const onReadyState = () => {
      if (document.readyState === "interactive") bump(45);
      if (document.readyState === "complete") bump(92);
    };

    const images = Array.from(document.images);
    const total = Math.max(images.length, 1);
    let loaded = 0;

    const onImageSettled = () => {
      loaded += 1;
      bump(45 + Math.round((loaded / total) * 40));
    };

    images.forEach((img) => {
      if (img.complete) {
        onImageSettled();
        return;
      }
      img.addEventListener("load", onImageSettled, { once: true });
      img.addEventListener("error", onImageSettled, { once: true });
    });

    const onWindowLoad = () => bump(100);

    onReadyState();
    document.addEventListener("readystatechange", onReadyState);
    window.addEventListener("load", onWindowLoad);

    // Safety: never hang the loader forever
    const safety = window.setTimeout(() => bump(100), 4500);

    // Soft climb while waiting so the fill always feels alive
    const pulse = window.setInterval(() => {
      if (target < 88) bump(target + 3);
    }, 400);

    raf = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      clearTimeout(safety);
      clearInterval(pulse);
      document.removeEventListener("readystatechange", onReadyState);
      window.removeEventListener("load", onWindowLoad);
    };
  }, [enabled]);

  return { progress, done };
}

const AD_FONT_SIZE = 100;
const AD_LETTER_SPACING = "-0.06em";

function measureAdInk(el: SVGTextElement) {
  const bbox = el.getBBox();
  const family = getComputedStyle(el).fontFamily;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx || bbox.width <= 0) return null;

  ctx.font = `600 ${AD_FONT_SIZE}px ${family}`;
  if ("letterSpacing" in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
      AD_LETTER_SPACING;
  }

  const ascent = ctx.measureText("AD").actualBoundingBoxAscent;
  if (!(ascent > 0)) return null;

  // Keep SVG glyph bottom; pull the top down to the real capital ink (not font ascent).
  const bottom = bbox.y + bbox.height;
  const top = -ascent;

  return {
    x: bbox.x,
    y: top,
    width: bbox.width,
    height: bottom - top,
  };
}

function AdLogo({ progress }: { progress: number }) {
  const fill = Math.min(100, Math.max(0, progress));
  const textRef = useRef<SVGTextElement>(null);
  const clipId = `ad-fill-${useId().replace(/:/g, "")}`;
  const [box, setBox] = useState({ x: 0, y: -72, width: 140, height: 72 });

  useLayoutEffect(() => {
    const measure = () => {
      const el = textRef.current;
      if (!el) return;
      const next = measureAdInk(el);
      if (next) setBox(next);
    };

    measure();
    void document.fonts.ready.then(measure);
  }, []);

  const clipY = box.y + box.height * (1 - fill / 100);
  const textStyle = {
    fontFamily: "var(--font-display), ui-sans-serif, system-ui, sans-serif",
    fontSize: AD_FONT_SIZE,
    fontWeight: 600,
    letterSpacing: AD_LETTER_SPACING,
  } as const;

  return (
    <svg
      aria-hidden
      className="overflow-visible text-[var(--ink)]"
      style={{
        height: "clamp(5.5rem, 22vw, 9.5rem)",
        aspectRatio: `${box.width} / ${box.height}`,
      }}
      viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`}
    >
      <defs>
        <clipPath id={clipId}>
          <rect
            x={box.x}
            y={clipY}
            width={box.width}
            height={box.height * (fill / 100)}
          />
        </clipPath>
      </defs>

      {/* Outline / empty state */}
      <text ref={textRef} x={0} y={0} fill="currentColor" fillOpacity={0.12} style={textStyle}>
        AD
      </text>

      {/* Fill rising from glyph bottom to glyph top */}
      <text x={0} y={0} fill="currentColor" clipPath={`url(#${clipId})`} style={textStyle}>
        AD
      </text>

      {/* Accent edge line at the fill surface */}
      <line
        x1={box.x}
        x2={box.x + box.width}
        y1={clipY}
        y2={clipY}
        stroke="var(--accent)"
        strokeOpacity={0.7}
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function PageLoader() {
  const reduced = useReducedMotion();
  const { progress, done } = useLoadProgress(!reduced);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!done) return;
    const timer = window.setTimeout(() => setVisible(false), reduced ? 0 : 120);
    return () => window.clearTimeout(timer);
  }, [done, reduced]);

  useEffect(() => {
    if (!visible) {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [visible]);

  const announceReady = () => {
    window.dispatchEvent(new Event("portfolio:ready"));
  };

  return (
    <AnimatePresence onExitComplete={announceReady}>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[var(--bg)]"
          role="status"
          aria-live="polite"
          aria-busy={!done}
          aria-label={`Loading ${progress}%`}
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            clipPath: "inset(0 0 100% 0)",
          }}
          transition={{ duration: reduced ? 0 : 0.75, ease: [0.76, 0, 0.24, 1] }}
          style={{ clipPath: "inset(0 0 0% 0)" }}
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -28, scale: 0.96 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center"
          >
            <AdLogo progress={progress} />

            <div className="mt-10 flex items-center gap-3 text-xs font-medium uppercase tracking-[0.28em] text-[var(--muted-soft)]">
              <span>Loading</span>
              <span className="tabular-nums text-[var(--ink)]">{String(progress).padStart(2, "0")}%</span>
            </div>

            <div className="mt-4 h-[2px] w-40 overflow-hidden rounded-full bg-[var(--border)]">
              <motion.div
                className="h-full origin-left bg-[var(--accent)]"
                initial={false}
                animate={{ scaleX: progress / 100 }}
                transition={{ type: "tween", ease: "easeOut", duration: 0.2 }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
