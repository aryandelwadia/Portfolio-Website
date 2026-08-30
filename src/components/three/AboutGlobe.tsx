"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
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
 * The Three.js scene stays unmounted until About is near the viewport.
 */
export function AboutGlobe({ sectionRef, className }: AboutGlobeProps) {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const reduced = useReducedMotion();
  const hostRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (!isDesktop || reduced) return;
    const node = hostRef.current ?? sectionRef.current;
    if (!node) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "35% 0px", threshold: 0 },
    );

    io.observe(node);
    return () => io.disconnect();
  }, [isDesktop, reduced, sectionRef]);

  if (!isDesktop || reduced) return null;

  return (
    <div
      ref={hostRef}
      className={cn(
        "pointer-events-none absolute inset-0 z-0 overflow-hidden bg-black",
        className,
      )}
      aria-hidden
    >
      {near ? <AboutGlobeScene sectionRef={sectionRef} /> : null}
    </div>
  );
}
