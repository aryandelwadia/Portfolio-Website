"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { usePortfolioReady } from "@/hooks/usePortfolioReady";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const AboutCanvas = dynamic(() => import("@/components/three/about/AboutCanvas"), {
  ssr: false,
  loading: () => null,
});

/** If 3D is unavailable the copy stands over a still of Earth. */
class SceneBoundary extends Component<
  { children: ReactNode; onFail: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type AboutSceneProps = {
  sectionRef: RefObject<HTMLElement | null>;
  phasesRef: RefObject<HTMLElement | null>;
};

/**
 * Pinned 3D backdrop for the intro and the phases (desktop, normal motion).
 * Mounts once the hero has settled, or straight away when About is near, so the
 * flight from the hero never waits for it.
 */
export function AboutScene({ sectionRef, phasesRef }: AboutSceneProps) {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const reduced = useReducedMotion();
  const ready = usePortfolioReady();
  const hostRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [drawn, setDrawn] = useState(true);
  const onFail = useCallback(() => setDrawn(false), []);
  const enabled = isDesktop && !reduced;

  useEffect(() => {
    const node = hostRef.current;
    if (!enabled || !node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setNear(true);
      },
      { rootMargin: "35% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [enabled]);

  useEffect(() => {
    if (!ready || !enabled) return;
    const timer = window.setTimeout(() => setNear(true), 2000);
    return () => window.clearTimeout(timer);
  }, [ready, enabled]);

  if (!enabled) return null;
  return (
    <div ref={hostRef} className="pointer-events-none absolute inset-0" aria-hidden>
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {drawn ? null : (
          <Image
            src="/models/earth/still-2.webp"
            alt=""
            width={1440}
            height={480}
            sizes="100vw"
            className="absolute inset-x-0 bottom-0 h-auto w-full"
          />
        )}
        <SceneBoundary onFail={onFail}>
          {near ? (
            <AboutCanvas sectionRef={sectionRef} phasesRef={phasesRef} hostRef={hostRef} onEarth={setDrawn} />
          ) : null}
        </SceneBoundary>
      </div>
    </div>
  );
}
