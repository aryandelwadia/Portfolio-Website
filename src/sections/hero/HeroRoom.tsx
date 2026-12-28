"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Lamp, Scan } from "lucide-react";
import type { RoomFocus } from "@/components/three/HeroRoomScene";
import { useCinematic } from "@/hooks/useCinematic";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/cn";
import { heroLoaded, heroStillLoaded } from "@/lib/heroLoad";

const HeroRoomScene = dynamic(() => import("@/components/three/HeroRoomScene"), {
  ssr: false,
  loading: () => null,
});

/** If WebGL is unavailable or an asset fails, the still image simply stays. */
class SceneBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const STOPS = {
  desk: {
    title: "The desk",
    text: "Where the full-stack work happens.",
    next: "shelf",
  },
  shelf: {
    title: "The reading corner",
    text: "Books, a good chair and rain on the window.",
    next: "desk",
  },
} as const;

const CONTROL =
  "inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";
const OUTLINE = "border border-white/30 bg-black/40 font-medium text-white hover:border-white/70";

type HeroRoomProps = {
  focus: RoomFocus;
  onFocusChange: (focus: RoomFocus) => void;
  /** Scroll position along the flight out of the window. */
  flight: React.RefObject<number>;
};

export function HeroRoom({ focus, onFocusChange, flight }: HeroRoomProps) {
  const cinematic = useCinematic();
  /** Phones, upright or sideways, have no room to look around in. */
  const small = useMediaQuery("(max-width: 767px), ((orientation: landscape) and (max-height: 500px))");

  const hostRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const exploreRef = useRef<HTMLButtonElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const wasExploring = useRef(false);

  const [visible, setVisible] = useState(true);
  const [live, setLive] = useState(false);
  const [failed, setFailed] = useState(false);
  const [still, setStill] = useState(false);
  const [lampsOn, setLampsOn] = useState(true);

  const allow3d = cinematic && !failed;
  const interactive = allow3d && live;

  const handleReady = useCallback(() => {
    setLive(true);
    heroLoaded();
  }, []);
  const handleStill = useCallback(() => {
    setStill(true);
    heroStillLoaded();
  }, []);
  const handleFail = useCallback(() => {
    setFailed(true);
    setLive(false);
    onFocusChange(null);
    heroLoaded();
  }, [onFocusChange]);

  // Reduced motion only gets the still, so there the hero is loaded once that is.
  useEffect(() => {
    if (!still) return;
    const scene = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const sync = () => {
      if (!scene.matches) heroLoaded();
    };
    sync();
    scene.addEventListener("change", sync);
    return () => scene.removeEventListener("change", sync);
  }, [still]);

  useEffect(() => {
    if (!allow3d) setLive(false);
    if (!allow3d || small) onFocusChange(null);
  }, [allow3d, small, onFocusChange]);

  useEffect(() => {
    const node = hostRef.current;
    if (!node) return;
    let onScreen = true;
    const sync = () => setVisible(onScreen && document.visibilityState === "visible");
    const io = new IntersectionObserver((entries) => {
      onScreen = Boolean(entries[entries.length - 1]?.isIntersecting);
      sync();
    });
    io.observe(node);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  const exploring = focus !== null;

  useEffect(() => {
    if (!exploring) {
      if (wasExploring.current) exploreRef.current?.focus({ preventScroll: true });
      wasExploring.current = false;
      return;
    }
    wasExploring.current = true;
    backRef.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onFocusChange(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [exploring, onFocusChange]);

  const stop = focus ? STOPS[focus] : null;

  return (
    <div ref={hostRef} className="absolute inset-0 z-0 overflow-hidden bg-black">
      {allow3d ? (
        <div className="absolute inset-0" aria-hidden>
          <SceneBoundary onError={handleFail}>
            <HeroRoomScene
              // Draws its first frames even off screen: the loader waits for them.
              active={visible || !live}
              focus={focus}
              lampsOn={lampsOn}
              anchor={anchorRef}
              flight={flight}
              onReady={handleReady}
              onLost={handleFail}
            />
          </SceneBoundary>
        </div>
      ) : null}

      <div className="pointer-events-none absolute inset-0 opacity-[var(--hero-still,1)]">
        <Image
          src="/models/room/poster.webp"
          alt=""
          fill
          priority
          sizes="(max-width: 767px) 170vh, 100vw"
          onLoad={handleStill}
          onError={handleStill}
          className={cn(
            "pointer-events-none object-cover object-[38%_50%] transition-opacity duration-1000 md:object-center",
            interactive ? "opacity-0" : "opacity-100",
          )}
        />
      </div>

      {/* Shades the ceiling behind the menu, and lets the stars fade towards About. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 hidden h-40 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.82),rgba(0,0,0,0))] opacity-[var(--hero-shade,1)] motion-safe:block"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(to_top,#000,transparent)] opacity-[var(--hero-space,0)]"
      />

      <div className="pointer-events-none absolute inset-0 opacity-[var(--hero-chrome,1)]">
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.92)_0%,rgba(0,0,0,0.6)_20%,rgba(0,0,0,0.12)_40%,rgba(0,0,0,0)_54%)] transition-opacity duration-700",
            focus ? "opacity-60" : "opacity-100",
          )}
        />
      </div>

      {interactive && !small ? (
        <div ref={anchorRef} className="absolute left-0 top-0 z-20 will-change-transform">
          <button
            ref={exploreRef}
            type="button"
            onClick={() => onFocusChange("desk")}
            tabIndex={exploring ? -1 : 0}
            aria-hidden={exploring ? true : undefined}
            className={cn(
              "flex h-11 -translate-x-1/2 -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-white/30 bg-black/70 px-5 text-sm font-medium text-white transition-[opacity,background-color,border-color] duration-300 hover:border-white/60 hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]",
              exploring && "pointer-events-none invisible opacity-0",
            )}
          >
            <Scan className="size-4 text-[var(--accent-soft)]" aria-hidden />
            Explore the room
          </button>
        </div>
      ) : null}

      {stop ? (
        <div className="absolute inset-x-0 bottom-0 z-20 mx-auto flex w-full max-w-[1400px] flex-wrap items-end justify-between gap-6 px-5 pb-8 md:px-8 lg:px-10">
          <div>
            <p className="font-display text-3xl font-semibold tracking-[-0.03em] text-white md:text-4xl">
              {stop.title}
            </p>
            <p className="mt-2 max-w-[42ch] text-[15px] leading-relaxed text-white/80">
              {stop.text}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              ref={backRef}
              type="button"
              onClick={() => onFocusChange(null)}
              className={cn(CONTROL, OUTLINE)}
            >
              <ArrowLeft className="size-4" aria-hidden />
              Back
            </button>
            <button
              type="button"
              onClick={() => setLampsOn((on) => !on)}
              className={cn(CONTROL, OUTLINE)}
            >
              <Lamp className="size-4" aria-hidden />
              {lampsOn ? "Lamps off" : "Lamps on"}
            </button>
            <button
              type="button"
              onClick={() => onFocusChange(stop.next)}
              className={cn(CONTROL, "bg-white font-semibold text-black hover:bg-white/85")}
            >
              Next view
              <ArrowRight className="size-4" aria-hidden />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
