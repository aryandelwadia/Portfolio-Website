"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const REST_EPSILON = 0.08;

/**
 * Springy magnetic pull with a light jelly squash — matches the
 * wiggle/follow feel from the button hover reference recording.
 * rAF only runs while the spring is settling (not forever at rest).
 */
export function useMagnetic(strength = 0.62) {
  const ref = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0, sx: 1, sy: 1 });
  const active = useRef(false);
  const rafRef = useRef(0);
  const startLoop = useRef(() => {});

  useEffect(() => {
    if (reduced) return;

    const tick = () => {
      const node = ref.current;
      const c = current.current;
      const t = target.current;

      c.x += (t.x - c.x) * 0.14;
      c.y += (t.y - c.y) * 0.14;

      const dx = t.x - c.x;
      const dy = t.y - c.y;
      // Damped jelly — subtle squash only
      const stretchX =
        1 + Math.min(Math.abs(dx) * 0.004, 0.035) - Math.min(Math.abs(dy) * 0.002, 0.018);
      const stretchY =
        1 + Math.min(Math.abs(dy) * 0.004, 0.035) - Math.min(Math.abs(dx) * 0.002, 0.018);
      const nextSx = active.current ? stretchX : 1;
      const nextSy = active.current ? stretchY : 1;
      c.sx += (nextSx - c.sx) * 0.12;
      c.sy += (nextSy - c.sy) * 0.12;

      if (node) {
        node.style.transform = `translate3d(${c.x}px, ${c.y}px, 0) scale(${c.sx}, ${c.sy})`;
      }

      const settled =
        !active.current &&
        Math.abs(c.x) < REST_EPSILON &&
        Math.abs(c.y) < REST_EPSILON &&
        Math.abs(c.sx - 1) < 0.002 &&
        Math.abs(c.sy - 1) < 0.002;

      if (settled) {
        if (node) node.style.transform = "translate3d(0px, 0px, 0) scale(1, 1)";
        c.x = 0;
        c.y = 0;
        c.sx = 1;
        c.sy = 1;
        rafRef.current = 0;
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    startLoop.current = () => {
      if (!rafRef.current) rafRef.current = requestAnimationFrame(tick);
    };

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
      startLoop.current = () => {};
    };
  }, [reduced]);

  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (reduced || !ref.current) return;
    active.current = true;
    const rect = ref.current.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    target.current = { x: x * strength, y: y * strength };
    startLoop.current();
  };

  const onPointerLeave = () => {
    active.current = false;
    target.current = { x: 0, y: 0 };
    startLoop.current();
  };

  return { ref, onPointerMove, onPointerLeave };
}
