"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "lenis/react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

let registered = false;

const LAYERS: Record<string, number> = {
  /** Soft lift — titles / headings */
  slow: -42,
  /** A bit more travel — media / cards */
  medium: -72,
  /** Opposite drift — secondary columns for depth */
  drift: 36,
};

/** Parallax helpers for editorial scroll storytelling. */
export function useParallaxSystem() {
  const reduced = useReducedMotion();
  const lenis = useLenis();

  useEffect(() => {
    if (reduced || typeof window === "undefined") return;
    if (!registered) {
      gsap.registerPlugin(ScrollTrigger);
      registered = true;
    }

    const tweens: gsap.core.Tween[] = [];

    for (const [name, y] of Object.entries(LAYERS)) {
      const nodes = gsap.utils.toArray<HTMLElement>(`[data-parallax="${name}"]`);
      for (const el of nodes) {
        tweens.push(
          gsap.fromTo(
            el,
            { y: -y * 0.35 },
            {
              y,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
              },
            },
          ),
        );
      }
    }

    return () => {
      tweens.forEach((tween) => {
        tween.scrollTrigger?.kill();
        tween.kill();
      });
    };
  }, [reduced]);

  // Keep ScrollTrigger in sync with Lenis smooth scroll (once per frame max)
  useEffect(() => {
    if (reduced || !lenis) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        ScrollTrigger.update();
      });
    };
    lenis.on("scroll", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      lenis.off("scroll", onScroll);
    };
  }, [lenis, reduced]);
}
