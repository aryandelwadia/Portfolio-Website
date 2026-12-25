"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { projects } from "@/constants/portfolio";
import type { OpenShot } from "@/components/three/city/route";
import { ProjectCase } from "@/sections/projects/ProjectCase";
import { caseSections } from "@/sections/projects/caseSections";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";
import { whenStill } from "@/lib/whenStill";

const CityCanvas = dynamic(() => import("@/components/three/city/CityCanvas"), {
  ssr: false,
  loading: () => null,
});

/** Screens of scrolling from the top of the stage to the skyline, then between stops. */
const DIVE_SCREENS = 1.4;
const STEP_SCREENS = 1.2;
/** Seconds each step takes when one scroll plays it. */
const DIVE_SECONDS = 5;
const STEP_SECONDS = 3.4;

const STILLS = [
  { src: "/models/city/still-0b.webp", alt: "A city at night from above, with a market hall and a hospital lit up" },
  { src: "/models/city/still-1b.webp", alt: "The FreshEats market: a brick hall with an iron and glass roof, glowing above produce stalls" },
  { src: "/models/city/still-2b.webp", alt: "The MediSync hospital at night, with a glass atrium and ambulances outside" },
];

const button =
  "inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";

const ramp = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** Without 3D the copy stands over stills of the same views. */
class SceneBoundary extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * The projects as buildings in a city at night. On desktop the camera drops out of orbit
 * through the clouds, then flies from one building to the next, one scroll at a time.
 * Phones and reduced motion get the same copy with stills.
 */
export function ProjectCity() {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const reduced = useReducedMotion();
  const cinematic = isDesktop && !reduced;
  const hostRef = useRef<HTMLDivElement>(null);
  const panels = useRef<(HTMLElement | null)[]>([]);
  const stills = useRef<(HTMLDivElement | null)[]>([]);
  /** In stops: 0 skyline, 1 and 2 the projects, -1 as the clouds begin to gather. */
  const progress = useRef(-2);
  /** The camera's view while a case study is open. */
  const shot = useRef<OpenShot>(null);
  const [study, setStudy] = useState<{ index: number; closing: boolean } | null>(null);
  /** On phones the case studies unfold in place instead. */
  const [unfolded, setUnfolded] = useState<number | null>(null);
  const openers = useRef<(HTMLButtonElement | null)[]>([]);
  const [near, setNear] = useState(false);
  const [drawn, setDrawn] = useState(false);
  const onReady = useCallback(() => setDrawn(true), []);
  const onFail = useCallback(() => setDrawn(false), []);
  const onLost = useCallback((lost: boolean) => setDrawn(!lost), []);

  const openStudy = (index: number) => {
    shot.current = { project: index, step: 0 };
    setStudy({ index, closing: false });
  };
  const onStep = useCallback((step: number) => {
    if (shot.current) shot.current = { ...shot.current, step };
  }, []);
  const onClose = useCallback(() => {
    shot.current = null;
    setStudy((current) => current && { ...current, closing: true });
  }, []);
  const onGone = () => {
    if (study) openers.current[study.index]?.focus({ preventScroll: true });
    setStudy(null);
  };
  useEffect(() => {
    if (cinematic) return;
    shot.current = null;
    setStudy(null);
  }, [cinematic]);
  const reading = study !== null && !study.closing;

  useEffect(() => {
    const host = hostRef.current;
    if (!cinematic || !host) return;
    let cancel: (() => void) | undefined;
    // Loads while the visitor rests in About, so the dive never waits for it.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        cancel = whenStill(() => setNear(true));
      },
      { rootMargin: "450% 0px" },
    );
    observer.observe(host);
    return () => {
      observer.disconnect();
      cancel?.();
    };
  }, [cinematic]);

  useEffect(() => {
    if (!cinematic) return;
    const shown = [...panels.current];
    const update = () => {
      const host = hostRef.current;
      if (!host) return;
      const travelled = -host.getBoundingClientRect().top / window.innerHeight;
      const past = travelled - DIVE_SCREENS;
      const at = past < 0 ? past / DIVE_SCREENS : past / STEP_SCREENS;
      progress.current = at;
      shown.forEach((panel, index) => {
        if (!panel) return;
        // The last one stays until the section has scrolled away.
        const away = index === shown.length - 1 ? Math.max(0, index - at) : Math.abs(at - index);
        const opacity = 1 - ramp(0.12, 0.4, away);
        panel.style.opacity = opacity.toFixed(3);
        panel.style.transform = `translateY(${((index - Math.min(at, 2)) * 60 * (1 - opacity)).toFixed(1)}px)`;
        panel.style.visibility = opacity < 0.01 ? "hidden" : "visible";
      });
      stills.current.forEach((still, index) => {
        if (!still) return;
        const enter = index === 0 ? ramp(-0.6, -0.4, at) : ramp(index - 0.7, index - 0.3, at);
        still.style.opacity = enter.toFixed(3);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      shown.forEach((panel) => panel?.removeAttribute("style"));
    };
  }, [cinematic, drawn]);

  const stop = (index: number) => ({ top: `${(DIVE_SCREENS + index * STEP_SCREENS) * 100}vh` });

  return (
    <div ref={hostRef} className="relative md:motion-safe:h-[530vh]">
      {/* Where each scroll comes to rest; links to the section land on the first. */}
      <div id={cinematic ? undefined : "projects"} className="absolute top-0 scroll-mt-20 md:motion-safe:hidden" />
      {STILLS.map((still, index) => (
        <div
          key={still.src}
          id={index === 0 && cinematic ? "projects" : undefined}
          data-flight-stop=""
          data-flight-seconds={index === 0 ? DIVE_SECONDS : STEP_SECONDS}
          className="absolute hidden md:motion-safe:block"
          style={stop(index)}
          aria-hidden
        />
      ))}

      <div className="md:motion-safe:sticky md:motion-safe:top-0 md:motion-safe:h-screen md:motion-safe:overflow-hidden">
        {cinematic ? (
          <div className="absolute inset-0" aria-hidden>
            {!drawn
              ? STILLS.map((still, index) => (
                  <div
                    key={still.src}
                    ref={(node) => {
                      stills.current[index] = node;
                    }}
                    className="absolute inset-0 opacity-0"
                  >
                    <Image src={still.src} alt="" fill sizes="100vw" className="object-cover" />
                  </div>
                ))
              : null}
            <SceneBoundary onFail={onFail}>
              {near ? (
                <CityCanvas progress={progress} shot={shot} hostRef={hostRef} onReady={onReady} onFail={onFail} onLost={onLost} />
              ) : null}
            </SceneBoundary>
          </div>
        ) : null}

        <Panel
          index={0}
          panels={panels}
          className="pt-24 md:motion-safe:items-center md:motion-safe:pt-[15vh] md:motion-safe:text-center"
        >
          <h2 className="font-display text-[clamp(3.25rem,11vw,9rem)] font-semibold leading-none tracking-[-0.04em] text-white">
            Projects
          </h2>
          <p className="mt-5 max-w-[34ch] text-base leading-relaxed text-white/80 md:text-lg">
            Two systems, built end to end.
          </p>
          <Still index={0} />
        </Panel>

        {projects.map((project, index) => (
          <Panel
            key={project.title}
            index={index + 1}
            panels={panels}
            scrim
            away={reading}
            className="pt-16 md:motion-safe:pt-28 lg:motion-safe:justify-center lg:motion-safe:pt-0"
          >
            <div className="max-w-xl lg:max-w-[min(29rem,33vw)]">
              <h3 className="font-display text-[clamp(2.5rem,5vw,4.75rem)] font-semibold leading-none tracking-[-0.035em] text-white">
                {project.title}
              </h3>
              <p className="mt-3 text-base font-medium text-white/90 md:text-lg">{project.type}</p>
              <p className="mt-5 max-w-[44ch] text-base leading-relaxed text-white/80">{project.summary}</p>
              <p className="mt-5 text-sm leading-relaxed text-white/65">{project.stack.slice(0, 5).join(", ")}</p>
              <div className="pointer-events-auto mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  ref={(node) => {
                    openers.current[index] = node;
                  }}
                  onClick={() => (cinematic ? openStudy(index) : setUnfolded(unfolded === index ? null : index))}
                  aria-expanded={cinematic ? undefined : unfolded === index}
                  className={cn(button, "bg-white font-semibold text-black hover:bg-white/85")}
                  aria-label={`${!cinematic && unfolded === index ? "Close" : "View"} ${project.title} case study`}
                >
                  {!cinematic && unfolded === index ? "Close case study" : "View case study"}
                </button>
              </div>
            </div>
            <Still index={index + 1} />
            {cinematic ? null : (
              <div
                className={cn(
                  "grid transition-[grid-template-rows] duration-500 ease-out motion-reduce:transition-none",
                  unfolded === index ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                )}
                inert={unfolded !== index}
              >
                <div className="max-w-2xl overflow-hidden">
                  {caseSections(project).map((section) => (
                    <div key={section.title} className="pt-10">
                      <h4 className="mb-4 font-display text-2xl font-semibold tracking-[-0.025em] text-white">{section.title}</h4>
                      {section.body}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Panel>
        ))}
        {study && cinematic ? (
          <ProjectCase
            key={study.index}
            project={projects[study.index]}
            closing={study.closing}
            onStep={onStep}
            onClose={onClose}
            onGone={onGone}
          />
        ) : null}
      </div>
    </div>
  );
}

function Panel({
  index,
  panels,
  scrim = false,
  away = false,
  className,
  children,
}: {
  index: number;
  panels: React.RefObject<(HTMLElement | null)[]>;
  scrim?: boolean;
  /** Fades the copy out while a case study takes its place. */
  away?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      ref={(node) => {
        panels.current[index] = node;
      }}
      className={cn(
        "relative flex flex-col px-4 sm:px-6 md:px-10 lg:px-14 md:motion-safe:pointer-events-none md:motion-safe:absolute md:motion-safe:inset-0",
        className,
      )}
    >
      {index === 0 ? (
        <div
          aria-hidden
          className="absolute inset-0 -z-10 hidden bg-[radial-gradient(ellipse_60%_46%_at_50%_24%,rgba(0,0,0,0.62),transparent)] md:motion-safe:block"
        />
      ) : null}
      {scrim ? (
        <div
          aria-hidden
          className="absolute inset-0 -z-10 hidden bg-[linear-gradient(to_bottom,rgba(0,0,0,0.72),transparent_62%)] md:motion-safe:block lg:bg-[linear-gradient(to_right,rgba(0,0,0,0.74),rgba(0,0,0,0.45)_28%,transparent_52%)]"
        />
      ) : null}
      <div
        inert={away}
        className={cn(
          "contents",
          scrim && "md:motion-safe:block md:motion-safe:transition-[opacity,transform] md:motion-safe:duration-500",
          away && "md:motion-safe:-translate-y-6 md:motion-safe:opacity-0",
        )}
      >
        {children}
      </div>
    </div>
  );
}

function Still({ index }: { index: number }) {
  return (
    <Image
      src={STILLS[index].src}
      alt={STILLS[index].alt}
      width={1440}
      height={810}
      sizes="(max-width: 767px) 100vw, 1100px"
      className="mt-9 h-auto w-full max-w-[68rem] md:motion-safe:hidden"
    />
  );
}
