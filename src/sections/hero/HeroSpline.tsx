"use client";

import { useEffect, useRef } from "react";
import type { Application } from "@splinetool/runtime";
import { usePortfolioReady } from "@/hooks/usePortfolioReady";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const SCENE = "https://prod.spline.design/HKL1GajsBa1ewT8p/scene.splinecode";
const MAX_DPR = 1.25;

/**
 * Spline hero scene via the runtime Application API (avoids the react-spline
 * package export issue under Next). Loads after the intro, skips mobile,
 * and pauses off-screen / in a hidden tab.
 */
export function HeroSpline() {
  const ready = usePortfolioReady();
  const reduced = useReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const allow3d = isDesktop && !reduced && ready;

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const appRef = useRef<Application | null>(null);
  const visibleRef = useRef(true);

  const syncPlayback = () => {
    const app = appRef.current;
    if (!app) return;
    if (visibleRef.current && document.visibilityState === "visible") app.play();
    else app.stop();
  };

  useEffect(() => {
    if (!allow3d) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    let disposed = false;
    let app: Application | null = null;

    import("@splinetool/runtime")
      .then(({ Application }) => {
        if (disposed) return;
        app = new Application(canvas, { renderMode: "auto" });
        return app.load(SCENE).then(() => {
          if (disposed) return;
          const renderer = (
            app as unknown as { _renderer?: { setPixelRatio: (n: number) => void } }
          )._renderer;
          renderer?.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR));
          appRef.current = app;
          syncPlayback();
        });
      })
      .catch(() => {
        // Scene fetch failures leave the black hero background.
      });

    return () => {
      disposed = true;
      appRef.current = null;
      app?.dispose();
    };
  }, [allow3d]);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || !allow3d) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = Boolean(entry?.isIntersecting);
        syncPlayback();
      },
      { threshold: 0.05, rootMargin: "10% 0px" },
    );

    io.observe(node);
    const onVisibility = () => syncPlayback();
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [allow3d]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-black"
      aria-hidden
    >
      {allow3d ? (
        <canvas ref={canvasRef} style={{ width: "100%", height: "100%" }} />
      ) : null}
    </div>
  );
}
