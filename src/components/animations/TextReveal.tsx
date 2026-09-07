"use client";

import { useEffect, useState } from "react";
import { motion, type Transition } from "motion/react";
import { usePortfolioReady } from "@/hooks/usePortfolioReady";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

/** Slow enough to read the reveal — tweak these to taste */
const TIMING = {
  lines: { duration: 1.15, stagger: 0.2 },
  chars: { duration: 1.0, stagger: 0.05 },
  words: { duration: 0.95, stagger: 0.09 },
} as const;

type SplitMode = "chars" | "words" | "lines";

type TextRevealProps = {
  text: string | string[];
  className?: string;
  as?: "p" | "h1" | "h2" | "h3" | "span" | "div";
  delay?: number;
  split?: SplitMode;
  trigger?: "view" | "mount";
};

const MASK =
  "inline-block overflow-hidden align-bottom [padding-block:0.2em] [margin-block:-0.2em]";
const MASK_LINE = "block overflow-hidden [padding-block:0.15em] [margin-block:-0.08em]";

export function TextReveal({
  text,
  className,
  as: Tag = "p",
  delay = 0,
  split = "words",
  trigger = "view",
}: TextRevealProps) {
  const reduced = useReducedMotion();
  const portfolioReady = usePortfolioReady();
  const [show, setShow] = useState(reduced);
  const [node, setNode] = useState<HTMLElement | null>(null);

  const asLines = split === "lines" || Array.isArray(text);
  const lines = Array.isArray(text) ? text : text.split("\n");
  const flat = Array.isArray(text) ? text.join(" ") : text;

  useEffect(() => {
    if (reduced) {
      setShow(true);
      return;
    }

    // Hero / mount: wait until the signature intro has fully exited
    if (trigger === "mount") {
      if (!portfolioReady) return;
      const id = window.requestAnimationFrame(() => setShow(true));
      return () => window.cancelAnimationFrame(id);
    }

    if (!node) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      // Fire when the block is clearly on screen (not early off-screen)
      { threshold: 0.25, rootMargin: "0px 0px -12% 0px" },
    );

    io.observe(node);
    return () => io.disconnect();
  }, [node, trigger, reduced, portfolioReady]);

  const transition = (index: number, duration: number, step: number): Transition => ({
    duration: reduced ? 0 : duration,
    delay: reduced ? 0 : delay + index * step,
    ease: EASE,
  });

  const item = (index: number, duration: number, step: number) => ({
    initial: reduced ? false : { y: "110%" },
    animate: show ? { y: "0%" } : { y: "110%" },
    transition: transition(index, duration, step),
  });

  let content: React.ReactNode;

  if (asLines) {
    const { duration, stagger } = TIMING.lines;
    content = lines.map((line, index) => (
      <span key={`${line}-${index}`} className={MASK_LINE}>
        <motion.span className="block will-change-transform" {...item(index, duration, stagger)}>
          {line}
        </motion.span>
      </span>
    ));
  } else if (split === "chars") {
    const { duration, stagger } = TIMING.chars;
    content = Array.from(flat).map((char, index) => (
      <span key={`${char}-${index}`} className={MASK} aria-hidden>
        <motion.span className="inline-block will-change-transform" {...item(index, duration, stagger)}>
          {char === " " ? "\u00A0" : char}
        </motion.span>
      </span>
    ));
  } else {
    const { duration, stagger } = TIMING.words;
    const words = flat.split(" ");
    content = words.map((word, index) => (
      <span key={`${word}-${index}`} className={MASK}>
        <motion.span className="inline-block will-change-transform" {...item(index, duration, stagger)}>
          {word}
          {index < words.length - 1 ? "\u00A0" : ""}
        </motion.span>
      </span>
    ));
  }

  const aria = split === "chars" ? { "aria-label": flat } : undefined;

  if (Tag === "h1") return <h1 ref={setNode} className={className} {...aria}>{content}</h1>;
  if (Tag === "h2") return <h2 ref={setNode} className={className} {...aria}>{content}</h2>;
  if (Tag === "h3") return <h3 ref={setNode} className={className} {...aria}>{content}</h3>;
  if (Tag === "span") return <span ref={setNode} className={className} {...aria}>{content}</span>;
  if (Tag === "div") return <div ref={setNode} className={className} {...aria}>{content}</div>;
  return <p ref={setNode} className={className} {...aria}>{content}</p>;
}
