"use client";

import { useParallaxSystem } from "@/hooks/useParallaxSystem";

/** Registers GSAP ScrollTrigger parallax layers. */
export function ScrollEffects() {
  useParallaxSystem();
  return null;
}
