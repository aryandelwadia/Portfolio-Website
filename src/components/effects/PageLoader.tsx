"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import gsap from "gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import {
  SIGNATURE_ASPECT,
  SIGNATURE_GLYPHS,
  SIGNATURE_VIEWBOX,
} from "@/components/effects/signaturePaths";

type Phase = "loading" | "signature" | "done";

const CLIP_PAD = 6;

const WRITE = {
  settle: 0.15,
  stagger: 0.07,
  baseDur: 0.26,
  widthDur: 0.3,
  hold: 0.22,
  exitSig: 0.45,
  exitWipe: 0.5,
} as const;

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
      current += (target - current) * 0.05;
      if (Math.abs(target - current) < 0.15) current = target;
      const next = Math.min(100, Math.round(current));
      setProgress((prev) => (prev === next ? prev : next));
      if (current < 100 || target < 100) {
        raf = requestAnimationFrame(tick);
      } else {
        setProgress(100);
        window.setTimeout(() => {
          if (!cancelled) setDone(true);
        }, 320);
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

    onReadyState();
    document.addEventListener("readystatechange", onReadyState);
    window.addEventListener("load", () => bump(100));

    const safety = window.setTimeout(() => bump(100), 4800);
    const pulse = window.setInterval(() => {
      if (target < 88) bump(target + 2);
    }, 520);

    raf = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      clearTimeout(safety);
      clearInterval(pulse);
      document.removeEventListener("readystatechange", onReadyState);
    };
  }, [enabled]);

  return { progress, done };
}

type BootLine = {
  at: number;
  prompt: string;
  text: string;
  tone: "cmd" | "ok" | "ready";
};

const BOOT_LINES: BootLine[] = [
  { at: 0, prompt: "$", text: "boot portfolio --user aryan", tone: "cmd" },
  { at: 18, prompt: ">", text: "mounting /projects", tone: "ok" },
  { at: 36, prompt: ">", text: "loading /experience", tone: "ok" },
  { at: 54, prompt: ">", text: "compiling /skills", tone: "ok" },
  { at: 72, prompt: ">", text: "syncing /ideas", tone: "ok" },
  {
    at: 90,
    prompt: "\u2713",
    text: "systems online",
    tone: "ready",
  },
];

function progressBar(percent: number, width = 22) {
  const clamped = Math.min(100, Math.max(0, percent));
  const filled = Math.min(
    width,
    Math.max(0, Math.round((clamped / 100) * width)),
  );
  return "\u2588".repeat(filled) + "\u2591".repeat(width - filled);
}

type TerminalLoaderProps = {
  progress: number;
};

function TerminalLoader(props: TerminalLoaderProps) {
  const progress = props.progress;
  const visible = BOOT_LINES.filter((line) => progress >= line.at);
  const active = visible[visible.length - 1];
  const activeText = active ? active.text : "";
  const activeKey = active ? String(active.at) + ":" + activeText : "";
  const [typed, setTyped] = useState("");

  useEffect(() => {
    if (!activeText) return;
    setTyped("");
    let i = 0;
    let timer = 0;
    const tick = () => {
      i += 1;
      setTyped(activeText.slice(0, i));
      if (i < activeText.length) {
        timer = window.setTimeout(tick, 22 + Math.random() * 28);
      }
    };
    timer = window.setTimeout(tick, 80);
    return () => window.clearTimeout(timer);
  }, [activeKey, activeText]);

  useEffect(() => {
    if (progress >= 100 && activeText) setTyped(activeText);
  }, [progress, activeText]);

  return (
    <div className="relative w-full max-w-[min(94vw,34rem)] px-4">
      <div className="overflow-hidden rounded-xl border border-white/[0.12] bg-black shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
        <div className="flex items-center gap-3 border-b border-white/[0.08] bg-[#111] px-4 py-2.5">
          <div className="flex items-center gap-1.5" aria-hidden>
            <span className="size-2.5 rounded-full bg-[#ff5f57]" />
            <span className="size-2.5 rounded-full bg-[#febc2e]" />
            <span className="size-2.5 rounded-full bg-[#28c840]" />
          </div>
          <p className="min-w-0 truncate font-mono text-[11px] tracking-wide text-[#7a7a7a]">
            aryan@portfolio — boot.sh
          </p>
        </div>

        <div className="overflow-hidden px-4 py-5 font-mono text-[12.5px] leading-relaxed text-[#c8c8c8] sm:px-5 sm:py-6 sm:text-[13.5px]">
          <div className="space-y-1.5">
            {visible.map((line) => {
              const isActive = line === active;
              const shown = isActive ? typed : line.text;
              const toneClass =
                line.tone === "cmd"
                  ? "text-[#e8e6e3]"
                  : line.tone === "ready"
                    ? "text-[var(--accent-soft)]"
                    : "text-[#9ca3af]";
              const promptClass =
                line.tone === "ready"
                  ? "text-[#28c840]"
                  : line.tone === "cmd"
                    ? "text-[var(--accent)]"
                    : "text-[#5c5c5c]";

              return (
                <motion.p
                  key={line.at}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className={"flex gap-2 " + toneClass}
                >
                  <span className={"shrink-0 " + promptClass}>{line.prompt}</span>
                  <span className="min-w-0">
                    {shown}
                    {isActive ? (
                      <span
                        className="terminal-caret ml-0.5 inline-block h-[1.05em] w-[0.55em] translate-y-[0.12em] bg-[var(--accent)] align-baseline"
                        aria-hidden
                      />
                    ) : null}
                  </span>
                  {!isActive && line.tone === "ok" ? (
                    <span className="ml-auto shrink-0 text-[#28c840]">ok</span>
                  ) : null}
                </motion.p>
              );
            })}
          </div>

          <div className="mt-5 border-t border-white/[0.06] pt-4">
            <div className="flex items-center justify-between gap-3 text-[11px] uppercase tracking-[0.18em] text-[#6b6b6b]">
              <span>progress</span>
              <span className="tabular-nums text-[var(--accent-soft)]">
                {String(progress).padStart(2, "0")}%
              </span>
            </div>
            <p className="mt-2 tracking-tight text-white" aria-hidden>
              [{progressBar(progress)}]
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function SignatureStage({
  reduced,
  onComplete,
}: {
  reduced: boolean;
  onComplete: () => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const sigRef = useRef<SVGSVGElement>(null);
  const clipRectsRef = useRef<(SVGRectElement | null)[]>([]);
  const strokeRefs = useRef<(SVGPathElement | null)[]>([]);
  const completedRef = useRef(false);

  const complete = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    const root = rootRef.current;
    const sig = sigRef.current;
    if (!root || !sig) {
      complete();
      return;
    }

    if (reduced) {
      gsap.set(sig, { opacity: 1 });
      SIGNATURE_GLYPHS.forEach((glyph, index) => {
        const clip = clipRectsRef.current[index];
        if (clip) {
          gsap.set(clip, {
            attr: { width: glyph.maxX - glyph.minX + CLIP_PAD * 2 },
          });
        }
      });
      const tween = gsap.to(root, {
        opacity: 0,
        duration: 0.15,
        onComplete: complete,
      });
      return () => {
        tween.kill();
      };
    }

    gsap.set(sig, {
      opacity: 1,
      visibility: "visible",
      scale: 0.985,
      transformOrigin: "50% 55%",
    });

    SIGNATURE_GLYPHS.forEach((_, index) => {
      const stroke = strokeRefs.current[index];
      const clip = clipRectsRef.current[index];
      if (stroke) {
        const len = Math.max(stroke.getTotalLength(), 1);
        gsap.set(stroke, {
          strokeDasharray: len,
          strokeDashoffset: len,
          opacity: 1,
          visibility: "visible",
        });
      }
      if (clip) gsap.set(clip, { attr: { width: 0 } });
    });

    const tl = gsap.timeline({
      defaults: { ease: "sine.inOut" },
      onComplete: complete,
    });

    tl.to({}, { duration: WRITE.settle });
    tl.to(
      sig,
      { scale: 1, duration: WRITE.settle + 1.35, ease: "sine.out" },
      WRITE.settle,
    );

    SIGNATURE_GLYPHS.forEach((glyph, index) => {
      const fullW = glyph.maxX - glyph.minX + CLIP_PAD * 2;
      const startAt = WRITE.settle + 0.04 + index * WRITE.stagger;
      const drawDur =
        WRITE.baseDur + ((glyph.maxX - glyph.minX) / 602) * WRITE.widthDur;
      const stroke = strokeRefs.current[index];
      const clip = clipRectsRef.current[index];

      if (stroke) {
        tl.to(
          stroke,
          { strokeDashoffset: 0, duration: drawDur, ease: "sine.inOut" },
          startAt,
        );
      }
      if (clip) {
        tl.to(
          clip,
          {
            attr: { width: fullW },
            duration: drawDur * 0.92,
            ease: "sine.out",
          },
          startAt + 0.03,
        );
      }
      if (stroke) {
        tl.to(
          stroke,
          { opacity: 0, duration: 0.18, ease: "sine.in" },
          startAt + drawDur * 0.75,
        );
      }
    });

    tl.to({}, { duration: WRITE.hold });
    tl.to(
      sig,
      {
        scale: 1.04,
        y: -12,
        opacity: 0,
        duration: WRITE.exitSig,
        ease: "power2.inOut",
      },
      "-=0.02",
    );
    tl.to(
      root,
      {
        clipPath: "inset(0 0 100% 0)",
        duration: WRITE.exitWipe,
        ease: "power2.inOut",
      },
      "-=0.4",
    );

    const failsafe = window.setTimeout(complete, 6000);

    return () => {
      window.clearTimeout(failsafe);
      tl.kill();
    };
  }, [complete, reduced]);

  return (
    <div
      ref={rootRef}
      className="absolute inset-0 flex items-center justify-center text-[var(--accent)]"
      style={{ clipPath: "inset(0 0 0% 0)" }}
    >
      <div className="flex w-full max-w-[min(92vw,42rem)] items-center justify-center px-6">
        <svg
          ref={sigRef}
          viewBox={SIGNATURE_VIEWBOX}
          className="h-auto w-full will-change-transform"
          style={{ aspectRatio: `${SIGNATURE_ASPECT}`, opacity: 0 }}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <title>Aryan Delawadia</title>
          <defs>
            {SIGNATURE_GLYPHS.map((glyph, index) => (
              <clipPath key={`c-${index}`} id={`sig-stage-clip-${index}`}>
                <rect
                  ref={(el) => {
                    clipRectsRef.current[index] = el;
                  }}
                  x={glyph.minX - CLIP_PAD}
                  y={glyph.minY - CLIP_PAD}
                  width={0}
                  height={glyph.maxY - glyph.minY + CLIP_PAD * 2}
                />
              </clipPath>
            ))}
          </defs>
          {SIGNATURE_GLYPHS.map((glyph, index) => (
            <g key={`g-${index}`}>
              <path
                ref={(el) => {
                  strokeRefs.current[index] = el;
                }}
                d={glyph.d}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                opacity={0}
              />
              <path
                d={glyph.d}
                fill="currentColor"
                clipPath={`url(#sig-stage-clip-${index})`}
              />
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

/** Loading → signature write → portfolio. One component, no session/event races. */
export function PageLoader() {
  const reduced = useReducedMotion();
  const { progress, done } = useLoadProgress(!reduced);
  const [phase, setPhase] = useState<Phase>("loading");
  const announced = useRef(false);

  useEffect(() => {
    if (phase === "done") {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [phase]);

  useEffect(() => {
    if (!done || phase !== "loading") return;
    const t = window.setTimeout(() => {
      setPhase(reduced ? "done" : "signature");
    }, reduced ? 0 : 650);
    return () => window.clearTimeout(t);
  }, [done, phase, reduced]);

  useEffect(() => {
    if (phase !== "done" || announced.current) return;
    announced.current = true;
    document.body.style.overflow = "";
    window.dispatchEvent(new Event("portfolio:ready"));
  }, [phase]);

  if (phase === "done") return null;

  return (
    <div
      className="fixed inset-0 z-[200] bg-black"
      role="status"
      aria-live="polite"
      aria-busy={phase === "loading"}
      aria-label={
        phase === "loading" ? `Loading ${progress}%` : "Intro signature"
      }
    >
      <AnimatePresence>
        {phase === "loading" && (
          <motion.div
            key="loading"
            className="absolute inset-0 flex flex-col items-center justify-center bg-black"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: reduced ? 0 : 0.4,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <TerminalLoader progress={progress} />
          </motion.div>
        )}
      </AnimatePresence>

      {phase === "signature" && (
        <SignatureStage
          reduced={reduced}
          onComplete={() => setPhase("done")}
        />
      )}
    </div>
  );
}
