"use client";

import { useEffect, useRef, useState } from "react";
import { usePortfolioReady } from "@/hooks/usePortfolioReady";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const CHARSET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";

type DecryptedTextProps = {
  text: string;
  className?: string;
  /** Delay before decryption starts (ms). */
  delay?: number;
  /** Interval between letter reveals (ms). */
  speed?: number;
  /** How often scrambled glyphs refresh (ms). Lower = faster flicker. */
  scrambleSpeed?: number;
  as?: "span" | "div" | "p" | "h1" | "h2" | "h3";
};

function scrambleChar() {
  return CHARSET[Math.floor(Math.random() * CHARSET.length)] ?? "#";
}

function scrambleFrom(text: string, revealed: number) {
  return Array.from(text)
    .map((char, i) => {
      if (char === " ") return " ";
      if (i < revealed) return char;
      return scrambleChar();
    })
    .join("");
}

/** Deterministic placeholder so SSR + first client paint match. */
function placeholderFrom(text: string) {
  return Array.from(text)
    .map((char) => (char === " " ? " " : "#"))
    .join("");
}

export function DecryptedText({
  text,
  className,
  delay = 0,
  speed = 95,
  scrambleSpeed = 18,
  as: Tag = "span",
}: DecryptedTextProps) {
  const reduced = useReducedMotion();
  const ready = usePortfolioReady();
  const [revealed, setRevealed] = useState(0);
  const [display, setDisplay] = useState(() => placeholderFrom(text));
  const [mounted, setMounted] = useState(false);
  const revealedRef = useRef(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    revealedRef.current = revealed;
  }, [revealed]);

  useEffect(() => {
    if (!mounted) return;

    if (reduced) {
      setRevealed(text.length);
      setDisplay(text);
      return;
    }

    if (!ready) {
      setRevealed(0);
      revealedRef.current = 0;
      setDisplay(scrambleFrom(text, 0));
      return;
    }

    setRevealed(0);
    revealedRef.current = 0;
    setDisplay(scrambleFrom(text, 0));

    let scrambleId: number | undefined;
    let revealId: number | undefined;
    let current = 0;

    const startId = window.setTimeout(() => {
      scrambleId = window.setInterval(() => {
        if (revealedRef.current >= text.length) return;
        setDisplay(scrambleFrom(text, revealedRef.current));
      }, scrambleSpeed);

      revealId = window.setInterval(() => {
        current += 1;
        if (current >= text.length) {
          revealedRef.current = text.length;
          setRevealed(text.length);
          setDisplay(text);
          if (scrambleId !== undefined) window.clearInterval(scrambleId);
          if (revealId !== undefined) window.clearInterval(revealId);
          return;
        }
        revealedRef.current = current;
        setRevealed(current);
        setDisplay(scrambleFrom(text, current));
      }, speed);
    }, delay);

    return () => {
      window.clearTimeout(startId);
      if (scrambleId !== undefined) window.clearInterval(scrambleId);
      if (revealId !== undefined) window.clearInterval(revealId);
    };
  }, [text, delay, speed, scrambleSpeed, ready, reduced, mounted]);

  return (
    <Tag className={className} aria-label={text}>
      <span aria-hidden className="inline-block whitespace-pre">
        {Array.from(display).map((char, i) => (
          <span key={i} className={i < revealed ? undefined : "opacity-50"}>
            {char === " " ? "\u00A0" : char}
          </span>
        ))}
      </span>
    </Tag>
  );
}
