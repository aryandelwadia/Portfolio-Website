"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/cn";

/**
 * How quickly the ring catches up to the mouse.
 * Lower = slower / more lag (e.g. 0.08). Higher = snappier (e.g. 0.25).
 * Typical range: 0.08 – 0.2
 */
const RING_FOLLOW_SPEED = 0.1;

export function CustomCursor() {
  const reduced = useReducedMotion();
  const isFine = useMediaQuery("(pointer: fine)");
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [pressed, setPressed] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [onDark, setOnDark] = useState(false);

  useEffect(() => {
    if (reduced || !isFine) return;

    let raf = 0;
    let mx = 0;
    let my = 0;
    let rx = 0;
    let ry = 0;
    let hasPos = false;
    let hoveringInteractive = false;
    let currentLabel = "";
    let dark = false;

    const readThemeUnderCursor = (x: number, y: number) => {
      const el = document.elementFromPoint(x, y);
      const themeNode = el?.closest<HTMLElement>("[data-theme]");
      const nextDark = themeNode?.dataset.theme === "dark";
      if (nextDark !== dark) {
        dark = nextDark;
        setOnDark(nextDark);
        document.documentElement.dataset.surface = nextDark ? "dark" : "light";
      }
    };

    const onMove = (event: MouseEvent) => {
      mx = event.clientX;
      my = event.clientY;
      if (!hasPos) {
        rx = mx;
        ry = my;
        hasPos = true;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      }

      readThemeUnderCursor(mx, my);

      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-cursor], a, button");
      const nextHovering = Boolean(target);
      const nextLabel = target?.dataset.cursor || "";
      if (nextHovering !== hoveringInteractive) {
        hoveringInteractive = nextHovering;
        setHovering(nextHovering);
      }
      if (nextLabel !== currentLabel) {
        currentLabel = nextLabel;
        setLabel(nextLabel);
      }
    };

    const tick = () => {
      if (hasPos) {
        rx += (mx - rx) * RING_FOLLOW_SPEED;
        ry += (my - ry) * RING_FOLLOW_SPEED;
        if (ringRef.current) {
          ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
        }
      }
      raf = requestAnimationFrame(tick);
    };

    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
    };
  }, [reduced, isFine]);

  if (reduced || !isFine) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] hidden md:block" aria-hidden>
      <div ref={dotRef} className="absolute left-0 top-0 will-change-transform">
        <div
          className={cn(
            "size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-[scale,background-color] duration-200 ease-out",
            onDark ? "bg-white" : "bg-[var(--ink)]",
            pressed && "scale-150",
          )}
        />
      </div>
      <div ref={ringRef} className="absolute left-0 top-0 will-change-transform">
        <div
          className={cn(
            "flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full backdrop-blur-sm transition-[width,height,opacity,scale,background-color,border-color] duration-200 ease-out",
            onDark
              ? "border-white/40 bg-black/35 text-white"
              : "border-[var(--ink)]/35 bg-white/40 text-[var(--ink)]",
            hovering || pressed ? "size-16" : "size-9",
            pressed && "scale-90 opacity-70",
          )}
        >
          {label && (
            <span className="text-[10px] font-medium uppercase tracking-[0.18em]">{label}</span>
          )}
        </div>
      </div>
    </div>
  );
}
