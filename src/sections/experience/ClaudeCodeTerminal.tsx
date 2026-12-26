"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { CursorIgnore } from "@/components/effects/CursorIgnore";
import { experience, profile } from "@/constants/portfolio";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

const PROMPT = "what is my experience";
const SPINNERS = ["✶", "✻", "✽", "✱", "✢", "✣", "✤", "✥"] as const;
const OPEN_MS = 900;
const THINK_MS = 2000;
const SUBMIT_PAUSE_MS = 280;

type Phase = "idle" | "typing" | "thinking" | "replying" | "done";

type ClaudeCodeTerminalProps = {
  /** Fills the monitor in the 3D office instead of standing on the page as a window. */
  screen?: boolean;
  /** Starts the session; on the page it starts by itself when scrolled into view. */
  play?: boolean;
};

export function ClaudeCodeTerminal({ screen = false, play = false }: ClaudeCodeTerminalProps) {
  const reduced = useReducedMotion();
  const logRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [typed, setTyped] = useState("");
  const [spin, setSpin] = useState(0);
  const [revealed, setRevealed] = useState(0);
  const [bodyHeight, setBodyHeight] = useState<number>();

  useEffect(() => {
    if (play) setActive(true);
  }, [play]);

  const roles = useMemo(() => [...experience].toReversed(), []);
  const steps = 1 + roles.length;

  useEffect(() => {
    if (!active) return;
    if (reduced) {
      setPhase("done");
      setTyped(PROMPT);
      setRevealed(steps);
      return;
    }

    const t = window.setTimeout(() => setPhase("typing"), OPEN_MS);
    return () => window.clearTimeout(t);
  }, [active, reduced, steps]);

  useEffect(() => {
    if (phase !== "typing" || reduced) return;

    if (typed.length >= PROMPT.length) {
      const t = window.setTimeout(() => setPhase("thinking"), SUBMIT_PAUSE_MS);
      return () => window.clearTimeout(t);
    }

    const t = window.setTimeout(
      () => setTyped(PROMPT.slice(0, typed.length + 1)),
      34 + Math.random() * 32,
    );
    return () => window.clearTimeout(t);
  }, [phase, typed, reduced]);

  useEffect(() => {
    if (phase !== "thinking") return;
    const tick = window.setInterval(() => {
      setSpin((i) => (i + 1) % SPINNERS.length);
    }, 90);
    const done = window.setTimeout(() => setPhase("replying"), THINK_MS);
    return () => {
      window.clearInterval(tick);
      window.clearTimeout(done);
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== "replying") return;
    if (revealed >= steps) {
      const t = window.setTimeout(() => setPhase("done"), 180);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setRevealed((n) => n + 1), revealed === 0 ? 160 : 240);
    return () => window.clearTimeout(t);
  }, [phase, revealed, steps]);

  const submitted = phase === "thinking" || phase === "replying" || phase === "done";
  const inputValue = submitted ? "" : typed;
  const showCaret =
    phase === "typing" || phase === "done" || phase === "idle";

  useLayoutEffect(() => {
    if (reduced) return;
    const el = contentRef.current;
    if (!el) return;
    setBodyHeight(el.scrollHeight);
  }, [reduced, phase, typed, revealed, submitted]);

  useEffect(() => {
    if (reduced) return;
    const el = contentRef.current;
    if (!el) return;

    const measure = () => setBodyHeight(el.scrollHeight);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [reduced]);

  useEffect(() => {
    const node = logRef.current;
    if (!node) return;
    node.scrollTo({ top: node.scrollHeight, behavior: reduced ? "auto" : "smooth" });
  }, [phase, typed, revealed, reduced]);

  return (
    <CursorIgnore className={screen ? "h-full" : "[perspective:1400px]"}>
      <motion.div
        initial={reduced || screen ? false : { opacity: 0, y: 52, scale: 0.94, rotateX: 9 }}
        whileInView={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
        viewport={{ once: true, amount: 0.22 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        onViewportEnter={screen ? undefined : () => setActive(true)}
        className={cn(
          "origin-bottom overflow-hidden bg-[#111111]",
          screen ? "h-full" : "rounded-xl border border-white/[0.14] shadow-[0_28px_90px_rgba(0,0,0,0.55)]",
        )}
      >
        <div className="flex items-center gap-3 border-b border-white/[0.08] bg-[#161616] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-1.5" aria-hidden>
            <span className="size-2.5 rounded-full bg-[#ff5f57]" />
            <span className="size-2.5 rounded-full bg-[#febc2e]" />
            <span className="size-2.5 rounded-full bg-[#28c840]" />
          </div>
          <p className="min-w-0 truncate font-mono text-[11px] text-[#8a8a8a]">
            claude <span className="text-[#5c5c5c]">—</span> ~/GitHub/Portfolio-Website
          </p>
        </div>

        <motion.div
          initial={false}
          animate={reduced || screen || bodyHeight == null ? undefined : { height: bodyHeight }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden font-mono text-[13px] leading-relaxed text-[#e8e6e3] sm:text-[14px]"
        >
          <div ref={contentRef}>
            <div
              ref={logRef}
              className={cn("px-4 sm:px-6", screen ? "py-3" : "py-5 sm:py-6")}
              aria-live="polite"
            >
              <Banner />

              {submitted && (
                <motion.div
                  initial={reduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-5 rounded-md bg-white/[0.04] px-3 py-2 text-[#e8e6e3]"
                >
                  <span className="mr-2 text-[#888]">❯</span>
                  {PROMPT}
                </motion.div>
              )}

              {revealed >= 1 && (
                <motion.p
                  initial={reduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-4 text-[#e8e6e3]"
                >
                  <span className="text-[#d97757]">●</span> Here&apos;s {profile.name}&apos;s
                  experience.
                </motion.p>
              )}

              {roles.map((item, index) =>
                revealed >= index + 2 ? (
                  <motion.article
                    key={item.id}
                    initial={reduced ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="mt-5 pl-1 sm:mt-6 sm:pl-4"
                  >
                    {index > 0 && <div className="mb-5 h-px w-full bg-white/[0.08] sm:mb-6" />}
                    <p className="text-[#f4f4f5]">{item.company}</p>
                    <p className="text-[#d97757]">{item.role}</p>
                    <p className="text-[#888]">{item.period}</p>
                    <p className="mt-2 max-w-4xl text-[#c8c4bf]">{item.detail}</p>
                    <ul className="mt-2.5 max-w-4xl space-y-1.5 text-[#c8c4bf]">
                      {item.points.map((point) => (
                        <li key={point} className="flex gap-2.5">
                          <span className="shrink-0 text-[#d97757]">-</span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.article>
                ) : null,
              )}
            </div>

            <div className="px-4 pb-4 sm:px-6 sm:pb-5">
              {phase === "thinking" && (
                <p className="mb-2 flex items-center gap-2 text-[#d97757]">
                  <span className="inline-block w-[1.25ch] text-center">{SPINNERS[spin]}</span>
                  <span className="italic text-[#b9b1a9]">Thinking…</span>
                </p>
              )}

              <Rule />
              <div className="flex items-start gap-2 py-1.5">
                <span className="shrink-0 text-[#888]">❯</span>
                <p className="min-h-[1.25em] flex-1 break-words text-[#e8e6e3]">
                  {inputValue}
                  {showCaret && <Caret />}
                </p>
              </div>
              <Rule />
              <div className="mt-1.5 flex items-center justify-between gap-3 text-[11px] text-[#6b6b6b]">
                <span>? for shortcuts</span>
                <span className="truncate">opus 4.6 · 12%</span>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </CursorIgnore>
  );
}

function Banner() {
  return (
    <div className="flex items-start gap-3 sm:gap-4">
      <pre className="shrink-0 text-[11px] leading-[1.15] text-[#d97757] sm:text-[13px]">
        {` ▐▛███▜▌
▝▜█████▛▘
  ▘▘ ▝▝`}
      </pre>
      <div className="min-w-0 pt-0.5 text-[11.5px] leading-[1.45] sm:text-[13px]">
        <p>
          Claude Code <span className="text-[#888]">v2.1.69</span>
        </p>
        <p className="text-[#cbb7a7]">Opus 4.6 · Claude Max</p>
        <p className="truncate text-[#888]">~/GitHub/Portfolio-Website</p>
      </div>
    </div>
  );
}

function Rule() {
  return (
    <div className="overflow-hidden whitespace-nowrap text-[#888] leading-none" aria-hidden>
      {"─".repeat(96)}
    </div>
  );
}

function Caret() {
  return (
    <motion.span
      aria-hidden
      animate={{ opacity: [1, 0] }}
      transition={{ duration: 0.55, repeat: Infinity, repeatType: "mirror", ease: "linear" }}
      className="ml-px inline-block h-[1.05em] w-[0.55ch] translate-y-[0.18em] bg-[#d97757] align-baseline"
    />
  );
}
