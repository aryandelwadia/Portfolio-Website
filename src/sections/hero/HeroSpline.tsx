"use client";

import { useEffect, useRef } from "react";
import { Application } from "@splinetool/runtime";
import { usePortfolioReady } from "@/hooks/usePortfolioReady";

const SCENE = "https://prod.spline.design/HKL1GajsBa1ewT8p/scene.splinecode";

/**
 * Spline hero scene via the runtime Application API (avoids the react-spline
 * package export issue under Next). Pauses off-screen / during the loader.
 */
export function HeroSpline() {
  const ready = usePortfolioReady();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const appRef = useRef<Application | null>(null);
  const visibleRef = useRef(true);
  const readyRef = useRef(ready);
  readyRef.current = ready;

  const syncPlayback = () => {
    const app = appRef.current;
    if (!app) return;
    if (visibleRef.current && readyRef.current) app.play();
    else app.stop();
  };

  useEffect(() => {
    syncPlayback();
  }, [ready]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let disposed = false;
    const app = new Application(canvas);

    app
      .load(SCENE)
      .then(() => {
        if (disposed) {
          app.dispose();
          return;
        }
        appRef.current = app;
        syncPlayback();
      })
      .catch(() => {
        // Scene fetch failures leave the black hero background.
      });

    return () => {
      disposed = true;
      appRef.current = null;
      app.dispose();
    };
  }, []);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = Boolean(entry?.isIntersecting);
        syncPlayback();
      },
      { threshold: 0.05, rootMargin: "10% 0px" },
    );

    io.observe(node);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="absolute inset-0 z-0 overflow-hidden bg-black" aria-hidden>
      <canvas ref={canvasRef} style={{ width: "100%", height: "100%" }} />
    </div>
  );
}
