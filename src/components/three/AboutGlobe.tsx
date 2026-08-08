"use client";

import dynamic from "next/dynamic";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

const AboutGlobeScene = dynamic(() => import("@/components/three/AboutGlobeScene"), {
  ssr: false,
  loading: () => null,
});

type AboutGlobeProps = {
  sectionRef: React.RefObject<HTMLElement | null>;
  className?: string;
};

/**
 * Full-viewport globe behind About intro — sits on solid black under the copy.
 */
export function AboutGlobe({ sectionRef, className }: AboutGlobeProps) {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const reduced = useReducedMotion();

  if (!isDesktop || reduced) return null;

  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 z-0 overflow-hidden bg-black",
        className,
      )}
      aria-hidden
    >
      <AboutGlobeScene sectionRef={sectionRef} />
    </div>
  );
}
