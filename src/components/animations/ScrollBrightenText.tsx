"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

let registered = false;

type ScrollBrightenTextProps = {
  text: string;
  className?: string;
  /** Phrase(s) that resolve to the theme accent instead of ink. */
  highlight?: string | string[];
};

function normalizePhrase(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * Words start dull; on scroll they brighten left→right while the block drifts up.
 */
export function ScrollBrightenText({
  text,
  className,
  highlight,
}: ScrollBrightenTextProps) {
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLParagraphElement>(null);

  const highlights = (Array.isArray(highlight) ? highlight : highlight ? [highlight] : []).map(
    normalizePhrase,
  );

  const parts = text.split(" ");
  const highlightIndexes = new Set<number>();

  for (const phrase of highlights) {
    const phraseWords = phrase.split(" ");
    for (let i = 0; i <= parts.length - phraseWords.length; i++) {
      const slice = parts
        .slice(i, i + phraseWords.length)
        .join(" ")
        .toLowerCase();
      if (slice === phrase) {
        for (let j = 0; j < phraseWords.length; j++) highlightIndexes.add(i + j);
      }
    }
  }

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const words = Array.from(root.querySelectorAll<HTMLElement>("[data-word]"));
    if (words.length === 0) return;

    const inkWords = words.filter((el) => el.dataset.accent !== "true");
    const accentWords = words.filter((el) => el.dataset.accent === "true");

    if (reduced) {
      gsap.set(root, { y: 0 });
      gsap.set(inkWords, { opacity: 1, color: "var(--ink)" });
      gsap.set(accentWords, { opacity: 1, color: "var(--accent)" });
      return;
    }

    if (!registered) {
      gsap.registerPlugin(ScrollTrigger);
      registered = true;
    }

    gsap.set(root, { y: 56 });
    gsap.set(words, { opacity: 0.22, color: "var(--muted-soft)" });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: root,
        start: "top 78%",
        // The text is shorter on phones and comes to rest lower.
        end: () => (window.innerWidth < 768 || window.innerHeight < 500 ? "top 45%" : "top 28%"),
        scrub: 0.85,
      },
    });

    tl.to(root, { y: -28, ease: "none", duration: 1 }, 0);
    words.forEach((el, i) => {
      const accent = el.dataset.accent === "true";
      tl.to(
        el,
        {
          opacity: 1,
          color: accent ? "var(--accent)" : "var(--ink)",
          ease: "none",
          duration: 0.55,
        },
        0.05 + i * 0.08,
      );
    });

    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [text, reduced, highlight]);

  return (
    <p ref={rootRef} className={cn("will-change-transform", className)}>
      {parts.map((word, i) => (
        <span
          key={`${word}-${i}`}
          data-word
          data-accent={highlightIndexes.has(i) ? "true" : undefined}
          className="inline-block"
        >
          {word}
          {i < parts.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </p>
  );
}
