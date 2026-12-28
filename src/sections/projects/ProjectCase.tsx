"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, X } from "lucide-react";
import { useLenis } from "lenis/react";
import { caseSections } from "@/sections/projects/caseSections";
import type { Project } from "@/types/portfolio";
import { cn } from "@/lib/cn";

/** A pause this long between wheel events means a new scroll has begun. */
const QUIET_MS = 140;
/** Shortest time between two sections, so one push never skips any. */
const HOLD_MS = 550;
const SWIPE = 36;

const control =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/25 px-4 text-sm font-medium text-white transition-colors hover:border-white/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:pointer-events-none disabled:opacity-35";

type ProjectCaseProps = {
  project: Project;
  closing: boolean;
  onStep: (step: number) => void;
  onClose: () => void;
  onGone: () => void;
};

/**
 * A case study on a glass panel over the live city. Each scroll, swipe or arrow key shows the next
 * section and moves the camera; going past either end, or scrolling the page itself, closes it.
 */
export function ProjectCase({ project, closing, onStep, onClose, onGone }: ProjectCaseProps) {
  const lenis = useLenis();
  const sections = useMemo(() => caseSections(project), [project]);
  const [step, setStep] = useState(0);
  const [forward, setForward] = useState(true);
  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const stepRef = useRef(0);

  const go = useCallback(
    (next: number) => {
      if (next < 0 || next >= sections.length) {
        onClose();
        return;
      }
      setForward(next > stepRef.current);
      stepRef.current = next;
      setStep(next);
      onStep(next);
      bodyRef.current?.scrollTo(0, 0);
    },
    [onClose, onStep, sections.length],
  );

  useEffect(() => {
    panelRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (closing) return;
    // The scrollbar stays, so the page does not shift sideways.
    document.documentElement.dataset.reading = "";
    lenis?.stop();
    const start = window.scrollY;
    let lastWheel = 0;
    let lastDelta = 0;
    let lastMove = performance.now();
    let spent = true;
    let touchY: number | null = null;
    let touchScrolls = false;

    /** Long sections scroll inside the panel before the next one appears. */
    const canScroll = (direction: number) => {
      const body = bodyRef.current;
      if (!body) return false;
      const room = body.scrollHeight - body.clientHeight;
      return direction > 0 ? body.scrollTop < room - 2 : body.scrollTop > 2;
    };
    const move = (direction: number) => {
      const at = performance.now();
      if (at - lastMove < HOLD_MS) return false;
      lastMove = at;
      go(stepRef.current + direction);
      return true;
    };
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const direction = Math.sign(event.deltaY);
      if (!direction) return;
      const size = Math.abs(event.deltaY);
      const fresh =
        event.timeStamp - lastWheel > QUIET_MS ||
        Math.sign(lastDelta) !== direction ||
        size > Math.abs(lastDelta) * 1.6 + 6;
      lastWheel = event.timeStamp;
      lastDelta = event.deltaY;
      if (fresh) spent = false;
      if (spent) return;
      if (canScroll(direction)) {
        bodyRef.current?.scrollBy(0, event.deltaMode === 1 ? event.deltaY * 32 : event.deltaY);
        // Reaching the end takes a new push to go on.
        if (!canScroll(direction)) spent = true;
        return;
      }
      if (move(direction)) spent = true;
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "Tab") {
        const stops = [...(panelRef.current?.querySelectorAll<HTMLElement>("button:not(:disabled)") ?? [])];
        const first = stops[0];
        const last = stops[stops.length - 1];
        if (!first || !last) return;
        const inside = stops.includes(document.activeElement as HTMLElement);
        if (event.shiftKey ? document.activeElement === first || !inside : document.activeElement === last || !inside) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
        return;
      }
      const onControl = (event.target as HTMLElement | null)?.closest?.("a, button");
      let direction = 0;
      if (["ArrowDown", "ArrowRight", "PageDown"].includes(event.key)) direction = 1;
      else if (["ArrowUp", "ArrowLeft", "PageUp"].includes(event.key)) direction = -1;
      else if (event.key === " " && !onControl) direction = event.shiftKey ? -1 : 1;
      if (!direction) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!event.key.endsWith("Left") && !event.key.endsWith("Right") && canScroll(direction)) {
        bodyRef.current?.scrollBy({ top: direction * 120, behavior: "smooth" });
      } else if (!event.repeat) move(direction);
    };
    const onTouchStart = (event: TouchEvent) => {
      touchY = event.touches.length === 1 ? event.touches[0].clientY : null;
      touchScrolls = false;
    };
    const onTouchMove = (event: TouchEvent) => {
      if (touchY === null) return;
      const moved = touchY - event.touches[0].clientY;
      const direction = Math.sign(moved);
      const inside = bodyRef.current?.contains(event.target as Node) ?? false;
      if (touchScrolls || (inside && direction && canScroll(direction))) {
        touchScrolls = true;
        event.stopImmediatePropagation();
        return;
      }
      if (event.cancelable) event.preventDefault();
      event.stopImmediatePropagation();
      if (Math.abs(moved) > SWIPE && move(direction)) touchY = null;
    };
    // The menu's links and the scrollbar still move the page; the panel then makes way.
    const onScroll = () => {
      if (Math.abs(window.scrollY - start) > 24) onClose();
    };

    const wheelOptions = { passive: false, capture: true } as const;
    window.addEventListener("wheel", onWheel, wheelOptions);
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("touchstart", onTouchStart, { passive: true, capture: true });
    window.addEventListener("touchmove", onTouchMove, wheelOptions);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel, wheelOptions);
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("touchstart", onTouchStart, true);
      window.removeEventListener("touchmove", onTouchMove, wheelOptions);
      window.removeEventListener("scroll", onScroll);
      delete document.documentElement.dataset.reading;
      lenis?.start();
    };
  }, [closing, go, lenis, onClose]);

  const section = sections[step];
  const next = sections[step + 1];

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} case study`}
      tabIndex={-1}
      onAnimationEnd={(event) => {
        if (closing && event.target === event.currentTarget) onGone();
      }}
      className={cn(
        "absolute inset-x-3 bottom-3 z-20 flex h-[60dvh] flex-col md:inset-x-6 md:bottom-6 md:h-[54vh] overflow-hidden rounded-2xl border border-white/15 bg-black/85 text-white !outline-none",
        "side:inset-x-auto side:left-14 side:top-28 side:bottom-10 side:h-auto side:w-[clamp(25rem,36vw,34rem)]",
        closing ? "case-out" : "case-in",
      )}
    >
      <div className="flex items-start justify-between gap-4 px-6 pt-6">
        <div>
          <h3 className="font-display text-2xl font-semibold leading-tight tracking-[-0.025em]">{project.title}</h3>
          <p className="mt-1 text-sm text-white/65">{project.type}</p>
        </div>
        <button type="button" onClick={onClose} className={cn(control, "w-11 shrink-0 px-0")} aria-label="Close case study">
          <X size={18} aria-hidden />
        </button>
      </div>

      <div className="mt-4 flex gap-1.5 px-6">
        {sections.map((item, index) => (
          <button
            key={item.title}
            type="button"
            onClick={() => go(index)}
            aria-label={item.title}
            aria-current={index === step ? "step" : undefined}
            className="group flex h-6 flex-1 items-center focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          >
            <span
              className={cn(
                "h-[3px] w-full rounded-full transition-colors duration-300",
                index <= step ? "bg-white" : "bg-white/20 group-hover:bg-white/50",
              )}
            />
          </button>
        ))}
      </div>

      <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-5 no-scrollbar" data-lenis-prevent>
        <div key={step} className={forward ? "case-next" : "case-previous"} aria-live="polite">
          <h4 className="mb-4 font-display text-[clamp(1.75rem,2.6vw,2.375rem)] font-semibold leading-tight tracking-[-0.03em]">
            {section.title}
          </h4>
          {section.body}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-white/12 px-6 py-4">
        <button type="button" onClick={() => go(step - 1)} disabled={step === 0} className={cn(control, "w-11 px-0")} aria-label="Previous section">
          <ArrowUp size={18} aria-hidden />
        </button>
        <button type="button" onClick={() => go(step + 1)} className={cn(control, "border-white bg-white text-black hover:bg-white/85")}>
          {next ? next.title : "Back to the city"}
          {next ? <ArrowDown size={16} aria-hidden /> : null}
        </button>
      </div>
    </div>
  );
}
