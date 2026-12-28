"use client";

import { useEffect } from "react";
import { useLenis } from "lenis/react";
import { screenHeight, typingField } from "@/lib/screen";

/** Seconds for the flight from the hero to About, in each direction. */
const OUT_SECONDS = 4.2;
const BACK_SECONDS = 2.8;
/** Seconds between two phases, long enough to watch the satellite change. */
const STEP_SECONDS = 2.4;
/** How far into a phase (0 to 1) the page rests: its animation has just finished. */
const REST = 0.22;
/** Finger travel in pixels that counts as a deliberate swipe. */
const SWIPE = 8;
/** A pause this long between wheel events means a new scroll has begun. */
const QUIET_MS = 140;

const easeInOut = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;

type Direction = 1 | -1;

/**
 * One small scroll plays one whole step: hero to About, then each element marked
 * `data-flight-stop` in turn (`data-flight-seconds` sets how long the trip there takes). Scrolling the other way mid-step turns it around.
 * After the last stop the page scrolls normally. Dragging the scrollbar and
 * following links always move the page normally.
 */
export function useAutoFlight(enabled: boolean, screens: number) {
  const lenis = useLenis();

  useEffect(() => {
    if (!enabled || !lenis) return;

    let heading: Direction | null = null;
    let target = 0;
    let lastWheel = 0;
    let lastDelta = 0;
    /** True until the scroll that started a step (and its inertia) has died down. */
    let spent = false;
    let touchY: number | null = null;
    let touchUsed = false;

    const landing = () => Math.round(screenHeight() * screens);
    const stops = () => {
      const marked = [...document.querySelectorAll<HTMLElement>("[data-flight-stop]")].map((node) => {
        const box = node.getBoundingClientRect();
        return {
          y: Math.round(box.top + window.scrollY + box.height * REST),
          seconds: Number(node.dataset.flightSeconds) || STEP_SECONDS,
        };
      });
      return [{ y: 0, seconds: 0 }, { y: landing(), seconds: OUT_SECONDS }, ...marked];
    };

    /** The next resting place this way, or null when the page should scroll normally. */
    const nextStop = (direction: Direction) => {
      if (lenis.isStopped) return null;
      const all = stops().map((stop) => stop.y);
      const y = window.scrollY;
      if (direction === 1) return all.find((stop) => stop > y + 4) ?? null;
      if (y > all[all.length - 1] + 4) return null;
      return all.reverse().find((stop) => stop < y - 4) ?? null;
    };

    const fly = (direction: Direction) => {
      if (heading === direction) return;
      const next = nextStop(direction);
      if (next === null) return;
      heading = direction;
      target = next;
      const distance = Math.abs(target - window.scrollY);
      // The stretch being crossed belongs to the stop at its lower end.
      const all = stops();
      const lower = Math.max(1, all.findIndex((stop) => stop.y >= Math.max(target, window.scrollY) - 4));
      const full = lower === 1 && direction === -1 ? BACK_SECONDS : all[lower].seconds;
      const share = Math.min(1, distance / Math.max(1, all[lower].y - all[lower - 1].y));
      lenis.scrollTo(target, {
        duration: Math.max(0.6, full * Math.sqrt(share)),
        easing: easeInOut,
        lock: true,
        force: true,
        onComplete: () => {
          heading = null;
        },
      });
    };

    /** Links scroll the page themselves, which drops our lock without completing. */
    const settle = () => {
      if (heading !== null && !lenis.isLocked) heading = null;
    };

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      const field = (event.target as HTMLElement | null)?.closest?.("textarea");
      if (field && field === document.activeElement && field.scrollHeight > field.clientHeight + 1) return;
      settle();
      const direction: Direction = event.deltaY > 0 ? 1 : -1;
      const size = Math.abs(event.deltaY);
      const fresh =
        event.timeStamp - lastWheel > QUIET_MS ||
        Math.sign(lastDelta) !== direction ||
        // Inertia only fades, so a clear jump in strength is a new push.
        size > Math.abs(lastDelta) * 1.6 + 6;
      lastWheel = event.timeStamp;
      lastDelta = event.deltaY;
      if (fresh && heading === null) spent = false;

      const turning = heading !== null && heading !== direction;
      if (heading === null && !spent && nextStop(direction) === null) return;
      // From here on the wheel drives steps, not the page.
      event.preventDefault();
      event.stopImmediatePropagation();
      if (turning || (heading === null && !spent)) {
        spent = true;
        fly(direction);
      }
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      // Typing a message must move the text cursor, not the page.
      if ((event.target as HTMLElement | null)?.closest?.("input, textarea, select, [contenteditable]")) return;
      settle();
      const onControl = (event.target as HTMLElement | null)?.closest?.(
        "a, button, input, textarea, select",
      );
      let direction: Direction;
      if (event.key === "ArrowDown" || event.key === "PageDown") direction = 1;
      else if (event.key === "ArrowUp" || event.key === "PageUp") direction = -1;
      else if (event.key === " " && !onControl) direction = event.shiftKey ? -1 : 1;
      else return;
      if (nextStop(direction) === null && heading === null) return;
      event.preventDefault();
      if (!event.repeat) fly(direction);
    };

    const onTouchStart = (event: TouchEvent) => {
      touchY = event.touches.length === 1 ? event.touches[0].clientY : null;
      touchUsed = false;
    };
    const onTouchMove = (event: TouchEvent) => {
      if (touchY === null || event.touches.length !== 1) return;
      // With the keyboard up a swipe looks around the form; the journey goes on once it is away.
      if (typingField()) {
        if ((window.visualViewport?.height ?? 0) < screenHeight() * 0.85) return;
        typingField()?.blur();
      }
      settle();
      const moved = touchY - event.touches[0].clientY;
      if (moved === 0) return;
      const direction: Direction = moved > 0 ? 1 : -1;
      if (!touchUsed && heading === null && nextStop(direction) === null) return;
      if (event.cancelable) event.preventDefault();
      if (!touchUsed && Math.abs(moved) > SWIPE) {
        touchUsed = true;
        fly(direction);
      }
    };

    // Capture, so a wheel event that plays a step never reaches the smooth scroller.
    const wheelOptions = { passive: false, capture: true } as const;
    window.addEventListener("wheel", onWheel, wheelOptions);
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    return () => {
      window.removeEventListener("wheel", onWheel, wheelOptions);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [enabled, lenis, screens]);
}
