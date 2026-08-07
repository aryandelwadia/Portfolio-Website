"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { shouldIgnoreCursorTarget } from "@/lib/cursor";
import { cn } from "@/lib/cn";

const DOT_FOLLOW = 0.35;
const COVER_FOLLOW = 0.16;
const SIZE_FOLLOW = 0.2;
const IDLE_SIZE = 16;

function readRadius(el: HTMLElement) {
  const style = getComputedStyle(el);
  const radius = style.borderRadius;
  return radius && radius !== "0px" ? radius : "9999px";
}

export function CustomCursor() {
  const reduced = useReducedMotion();
  const isFine = useMediaQuery("(pointer: fine)");
  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [pressed, setPressed] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [morphing, setMorphing] = useState(false);

  useEffect(() => {
    if (reduced || !isFine) return;

    let raf = 0;
    let mx = 0;
    let my = 0;
    let hasPos = false;

    let dx = 0;
    let dy = 0;
    let cx = 0;
    let cy = 0;
    let dw = IDLE_SIZE;
    let dh = IDLE_SIZE;
    let cw = IDLE_SIZE;
    let ch = IDLE_SIZE;

    let hoveringInteractive = false;
    let isMorphing = false;
    let currentLabel = "";
    let activeEl: HTMLElement | null = null;
    let activeRadius = "9999px";
    let wiggleEl: HTMLElement | null = null;

    const clearWiggle = () => {
      if (wiggleEl) {
        wiggleEl.classList.remove("cursor-wiggle");
        wiggleEl = null;
      }
    };

    const triggerWiggle = (el: HTMLElement) => {
      if (wiggleEl === el) return;
      clearWiggle();
      wiggleEl = el;
      // restart animation
      el.classList.remove("cursor-wiggle");
      void el.offsetWidth;
      el.classList.add("cursor-wiggle");
    };

    const resolveTarget = (eventTarget: EventTarget | null) => {
      const el = (eventTarget as HTMLElement | null)?.closest<HTMLElement>(
        "[data-cursor], a, button",
      );
      if (!el || shouldIgnoreCursorTarget(el)) return null;
      return el;
    };

    const onMove = (event: MouseEvent) => {
      mx = event.clientX;
      my = event.clientY;
      if (!hasPos) {
        dx = cx = mx;
        dy = cy = my;
        hasPos = true;
      }

      const target = resolveTarget(event.target);
      const nextHovering = Boolean(target);
      const nextLabel = target?.dataset.cursor || "";
      const nextMorphing = Boolean(target);

      if (nextHovering !== hoveringInteractive) {
        hoveringInteractive = nextHovering;
        setHovering(nextHovering);
      }
      if (nextMorphing !== isMorphing) {
        isMorphing = nextMorphing;
        setMorphing(nextMorphing);
      }
      if (nextLabel !== currentLabel) {
        currentLabel = nextLabel;
        setLabel(nextLabel);
      }

      if (target) {
        activeEl = target;
        activeRadius = readRadius(target);
        triggerWiggle(target);
      } else {
        activeEl = null;
        activeRadius = "9999px";
        clearWiggle();
      }
    };

    const onLeaveWindow = () => {
      activeEl = null;
      clearWiggle();
      isMorphing = false;
      setMorphing(false);
      setHovering(false);
    };

    const tick = () => {
      let tx = mx;
      let ty = my;
      let tw = IDLE_SIZE;
      let th = IDLE_SIZE;
      let radius = "9999px";

      if (activeEl) {
        const rect = activeEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          tx = rect.left + rect.width / 2;
          ty = rect.top + rect.height / 2;
          tw = rect.width;
          th = rect.height;
          radius = activeRadius || readRadius(activeEl);
        }
      }

      dx += (tx - dx) * (activeEl ? DOT_FOLLOW : 0.55);
      dy += (ty - dy) * (activeEl ? DOT_FOLLOW : 0.55);
      cx += (tx - cx) * (activeEl ? COVER_FOLLOW : COVER_FOLLOW);
      cy += (ty - cy) * (activeEl ? COVER_FOLLOW : COVER_FOLLOW);

      dw += (tw - dw) * SIZE_FOLLOW;
      dh += (th - dh) * SIZE_FOLLOW;
      cw += (tw - cw) * (SIZE_FOLLOW * 0.85);
      ch += (th - ch) * (SIZE_FOLLOW * 0.85);

      if (dotRef.current) {
        const node = dotRef.current;
        node.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
        node.style.width = `${dw}px`;
        node.style.height = `${dh}px`;
        node.style.borderRadius = radius;
      }

      if (coverRef.current) {
        const node = coverRef.current;
        node.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
        node.style.width = `${cw}px`;
        node.style.height = `${ch}px`;
        node.style.borderRadius = radius;
      }

      raf = requestAnimationFrame(tick);
    };

    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("mouseleave", onLeaveWindow);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      clearWiggle();
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("mouseleave", onLeaveWindow);
    };
  }, [reduced, isFine]);

  if (reduced || !isFine) return null;

  const active = hovering || pressed;
  const showLabel = Boolean(label) && active && !morphing;

  return (
    <div
      ref={rootRef}
      className="pointer-events-none fixed inset-0 z-[100] hidden mix-blend-difference md:block"
      aria-hidden
    >
      <div
        ref={dotRef}
        className={cn(
          "absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 bg-white will-change-transform",
          pressed && "opacity-80",
        )}
        style={{ width: IDLE_SIZE, height: IDLE_SIZE, borderRadius: 9999 }}
      />

      <div
        ref={coverRef}
        className={cn(
          "absolute left-0 top-0 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center bg-white will-change-transform",
          pressed && "opacity-80",
        )}
        style={{ width: IDLE_SIZE, height: IDLE_SIZE, borderRadius: 9999 }}
      >
        {showLabel && (
          <span className="max-w-[4.5rem] px-1.5 text-center text-[10px] font-medium uppercase leading-tight tracking-[0.16em] text-black">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
