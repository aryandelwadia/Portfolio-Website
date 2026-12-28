import { useSyncExternalStore } from "react";
import { scrolling } from "@/lib/calm";
import { isPhone } from "@/lib/phone";

/** Pixels drawn per CSS pixel, sharpest first. Slower devices step down until motion is smooth. Phones have fewer, finer pixels. */
const LEVELS = isPhone() ? [2, 1.5, 1.25, 1] : [1.5, 1.25, 1, 0.85];
/** Slower than this (milliseconds per frame) reads as lag. */
const SLOW = 1000 / 50;
const SAMPLE = 80;
/** Longer pauses are one-off hitches or a hidden tab, which fewer pixels would not cure. */
const HITCH = 90;
/** A step that wins less than this share is undone: something else sets the pace. */
const WORTH = 0.06;

let level = 0;
let locked = false;
let frames: number[] = [];
let lastFrame = 0;
let before: number | null = null;
let restAt = 0;
const listeners = new Set<() => void>();

const own = () => (typeof window === "undefined" ? 1 : window.devicePixelRatio || 1);
const ratio = () => Math.min(own(), LEVELS[level]);

function change(to: number) {
  level = to;
  frames = [];
  restAt = performance.now() + 900;
  listeners.forEach((listener) => listener());
}

/** Call once per drawn frame. Scenes may overlap; each frame still counts once. */
export function measureFrame(now: number) {
  const delta = now - lastFrame;
  if (delta < 2) return;
  lastFrame = now;
  if (locked || now < restAt || delta > HITCH) return;
  frames.push(delta);
  // The picture is only resized while it rests, where nobody sees it.
  if (frames.length < SAMPLE || scrolling()) {
    if (frames.length > SAMPLE * 4) frames.splice(0, SAMPLE);
    return;
  }
  const kept = [...frames].sort((a, b) => a - b).slice(0, Math.floor(frames.length * 0.9));
  const mean = kept.reduce((sum, frame) => sum + frame, 0) / kept.length;
  frames = [];
  if (before !== null) {
    const won = 1 - mean / before;
    before = null;
    if (won < WORTH) {
      locked = true;
      change(level - 1);
      return;
    }
  }
  if (mean < SLOW) return;
  let next = level + 1;
  while (next < LEVELS.length && LEVELS[next] >= own()) next++;
  if (next >= LEVELS.length) return;
  before = mean;
  change(next);
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** The resolution every scene shares. */
export const useResolution = () => useSyncExternalStore(subscribe, ratio, () => 1);
