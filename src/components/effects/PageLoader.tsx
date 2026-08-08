"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

function useLoadProgress(enabled: boolean) {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setProgress(100);
      setDone(true);
      return;
    }

    let cancelled = false;
    let target = 8;
    let current = 0;
    let raf = 0;

    const tick = () => {
      if (cancelled) return;
      current += (target - current) * 0.08;
      if (Math.abs(target - current) < 0.15) current = target;
      const next = Math.min(100, Math.round(current));
      // Bail when the displayed percent is unchanged — avoids loader re-renders every frame
      setProgress((prev) => (prev === next ? prev : next));
      if (current < 100 || target < 100) {
        raf = requestAnimationFrame(tick);
      } else {
        setProgress(100);
        window.setTimeout(() => {
          if (!cancelled) setDone(true);
        }, 280);
      }
    };

    const bump = (value: number) => {
      target = Math.max(target, Math.min(100, value));
    };

    const onReadyState = () => {
      if (document.readyState === "interactive") bump(45);
      if (document.readyState === "complete") bump(92);
    };

    const images = Array.from(document.images);
    const total = Math.max(images.length, 1);
    let loaded = 0;

    const onImageSettled = () => {
      loaded += 1;
      bump(45 + Math.round((loaded / total) * 40));
    };

    images.forEach((img) => {
      if (img.complete) {
        onImageSettled();
        return;
      }
      img.addEventListener("load", onImageSettled, { once: true });
      img.addEventListener("error", onImageSettled, { once: true });
    });

    const onWindowLoad = () => bump(100);

    onReadyState();
    document.addEventListener("readystatechange", onReadyState);
    window.addEventListener("load", onWindowLoad);

    // Safety: never hang the loader forever
    const safety = window.setTimeout(() => bump(100), 4500);

    // Soft climb while waiting so the fill always feels alive
    const pulse = window.setInterval(() => {
      if (target < 88) bump(target + 3);
    }, 400);

    raf = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      clearTimeout(safety);
      clearInterval(pulse);
      document.removeEventListener("readystatechange", onReadyState);
      window.removeEventListener("load", onWindowLoad);
    };
  }, [enabled]);

  return { progress, done };
}

const WORDS = ["projects", "experience", "skills", "ideas", "projects"];

function WordLoader() {
  return (
    <div className="flex h-[1.2em] items-center font-display text-[clamp(2.75rem,7vw,4.25rem)] font-medium leading-none">
      <p className="text-white">loading</p>
      <div className="relative h-full overflow-hidden after:pointer-events-none after:absolute after:inset-0 after:z-20 after:bg-[linear-gradient(#000_10%,transparent_30%,transparent_70%,#000_90%)]">
        <div className="loader-words-track">
          {WORDS.map((word, index) => (
            <span key={`${word}-${index}`} className="flex h-[1.2em] items-center pl-2.5 text-blue-500">
              {word}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PageLoader() {
  const reduced = useReducedMotion();
  const { progress, done } = useLoadProgress(!reduced);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!done) return;
    const timer = window.setTimeout(() => setVisible(false), reduced ? 0 : 120);
    return () => window.clearTimeout(timer);
  }, [done, reduced]);

  useEffect(() => {
    if (!visible) {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [visible]);

  const announceReady = () => {
    window.dispatchEvent(new Event("portfolio:ready"));
  };

  return (
    <AnimatePresence onExitComplete={announceReady}>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-black text-blue-500"
          role="status"
          aria-live="polite"
          aria-busy={!done}
          aria-label={`Loading ${progress}%`}
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            clipPath: "inset(0 0 100% 0)",
          }}
          transition={{ duration: reduced ? 0 : 0.75, ease: [0.76, 0, 0.24, 1] }}
          style={{ clipPath: "inset(0 0 0% 0)" }}
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -28, scale: 0.96 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center"
          >
            <WordLoader />

            <div className="mt-10 flex items-center gap-3 text-xs font-medium uppercase tracking-[0.28em] text-[var(--muted-soft)]">
              <span>Loading</span>
              <span className="tabular-nums text-white">{String(progress).padStart(2, "0")}%</span>
            </div>

            <div className="mt-4 h-[2px] w-40 overflow-hidden rounded-full bg-white/15">
              <motion.div
                className="h-full origin-left bg-blue-500"
                initial={false}
                animate={{ scaleX: progress / 100 }}
                transition={{ type: "tween", ease: [0.22, 1, 0.36, 1], duration: 0.45 }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
