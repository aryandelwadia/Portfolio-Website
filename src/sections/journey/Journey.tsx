"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { experience, projects, siteConfig, skillGroups } from "@/constants/portfolio";
import type { OpenShot } from "@/components/three/city/route";
import type { Signal } from "@/components/three/home/shared";
import { ContactForm } from "@/sections/contact/ContactForm";
import { ClaudeCodeTerminal } from "@/sections/experience/ClaudeCodeTerminal";
import { HomeFooter } from "@/sections/footer/HomeFooter";
import { ProjectCase } from "@/sections/projects/ProjectCase";
import { caseSections } from "@/sections/projects/caseSections";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";
import { setCovered } from "@/lib/covered";
import { whenStill } from "@/lib/whenStill";

const CityCanvas = dynamic(() => import("@/components/three/city/CityCanvas"), {
  ssr: false,
  loading: () => null,
});

/** Screens of scrolling from the top of the stage to the skyline, then between stops. */
const DIVE_SCREENS = 1.4;
const STEP_SCREENS = 1.2;
/** The monitor at OutFindr, in CSS pixels before it is laid over the 3D one. */
const MONITOR = { width: 1020, height: 646 };

const still = (name: string) => `/models/city/still-${name}.webp`;

/** Where each scroll comes to rest, how many seconds the way there takes, and a still of the view. */
const STOPS = [
  { id: "projects", seconds: 5, src: still("0b"), alt: "A city at night from above, with a market hall and a hospital lit up" },
  { seconds: 3.4, src: still("1b"), alt: "The FreshEats market: a brick hall with an iron and glass roof, glowing above produce stalls" },
  { seconds: 3.4, src: still("2b"), alt: "The MediSync hospital at night, with a glass atrium and ambulances outside" },
  { id: "skills", seconds: 5, src: still("3"), alt: "An elevated metro station at night with a silver train standing at the platform" },
  { seconds: 3, src: still("4"), alt: "The first car of the train, carrying the logos of C, C++, Java, Python, JavaScript and TypeScript" },
  { seconds: 2.2, src: still("5"), alt: "The second car of the train, carrying the logos of React, Next.js, Tailwind CSS, Bootstrap and Framer Motion" },
  { seconds: 2.2, src: still("6"), alt: "The third car of the train, carrying the logos of Node.js, Express, MongoDB and MySQL" },
  { seconds: 2.2, src: still("7"), alt: "The front car of the train, carrying the logos of a data tree, a neural network, Git and GitHub" },
  { id: "experience", seconds: 5.6, src: still("8"), alt: "A developer's desk by night in the OutFindr office" },
  { id: "contact", seconds: 6, src: still("9"), alt: "A radio dish on a hill above the city as it begins to grow light, with a satellite passing over" },
  { seconds: 5.6, src: still("10"), alt: "The bedroom from the first screen, now with the morning sun across the floor" },
] as const;
const SKILLS = 3;
const EXPERIENCE = 8;
const CONTACT = 9;
const HOME = STOPS.length - 1;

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
 * From the clouds all the way home, in one shot and one scroll per stop: the projects as buildings
 * in a city at night, the skills on a metro train, the job at a desk beside the line, the contact form
 * under a radio dish, and the room the page began in, at sunrise.
 * Phones and reduced motion get the same copy with stills.
 */
export function Journey() {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const reduced = useReducedMotion();
  const cinematic = isDesktop && !reduced;
  const hostRef = useRef<HTMLDivElement>(null);
  const panels = useRef<(HTMLElement | null)[]>([]);
  const stills = useRef<(HTMLDivElement | null)[]>([]);
  /** In stops (see STOPS), -1 as the clouds begin to gather. */
  const progress = useRef(-2);
  /** The camera's view while a case study is open. */
  const shot = useRef<OpenShot>(null);
  /** The visitor's message on its way up to the satellite. */
  const signal = useRef<Signal>({ phase: "idle", aim: 0, time: 0 });
  const monitor = useRef<HTMLDivElement>(null);
  const [atDesk, setAtDesk] = useState(false);
  const [study, setStudy] = useState<{ index: number; closing: boolean } | null>(null);
  /** On phones the case studies unfold in place instead. */
  const [unfolded, setUnfolded] = useState<number | null>(null);
  const openers = useRef<(HTMLButtonElement | null)[]>([]);
  const [near, setNear] = useState(false);
  const [drawn, setDrawn] = useState(false);
  /** Without 3D the whole journey falls back to stills. */
  const [failed, setFailed] = useState(false);
  const onReady = useCallback(() => setDrawn(true), []);
  const onFail = useCallback(() => {
    setDrawn(false);
    setFailed(true);
  }, []);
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
    // Loads from the moment the visitor lands in About, so the dive never waits for it.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        cancel = whenStill(() => setNear(true));
      },
      { rootMargin: "700% 0px" },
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
      // Full cloud, or the first still, hides Earth from here on.
      setCovered(at > (drawn ? -0.5 : -0.36));
      shown.forEach((panel, index) => {
        if (!panel) return;
        // The footer waits until the camera is back indoors.
        const opacity = index === HOME ? ramp(0.72, 0.94, at - index + 1) : 1 - ramp(0.12, index < EXPERIENCE ? 0.4 : 0.24, Math.abs(at - index));
        panel.style.opacity = opacity.toFixed(3);
        panel.style.transform = `translateY(${((index - at) * 60 * (1 - opacity)).toFixed(1)}px)`;
        panel.style.visibility = opacity < 0.01 ? "hidden" : "visible";
      });
      stills.current.forEach((still, index) => {
        if (!still) return;
        const enter = index === 0 ? ramp(-0.6, -0.4, at) : ramp(index - 0.7, index - 0.3, at);
        still.style.opacity = enter.toFixed(3);
      });
      if (Math.abs(at - EXPERIENCE) < 0.06) setAtDesk(true);
      // The 3D office lays the terminal over its monitor; without it the terminal stands beside the copy.
      if (!drawn && monitor.current) {
        const opacity = 1 - ramp(0.12, 0.3, Math.abs(at - EXPERIENCE));
        const scale = (window.innerWidth * 0.56) / MONITOR.width;
        monitor.current.style.opacity = opacity.toFixed(3);
        monitor.current.style.visibility = opacity < 0.01 ? "hidden" : "visible";
        monitor.current.style.transform = `translate(${window.innerWidth * 0.41}px, ${(window.innerHeight - MONITOR.height * scale) / 2}px) scale(${scale})`;
      }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      setCovered(false);
      shown.forEach((panel) => panel?.removeAttribute("style"));
    };
  }, [cinematic, drawn]);

  const job = experience[experience.length - 1];
  const stop = (index: number) => ({ top: `${(DIVE_SCREENS + index * STEP_SCREENS) * 100}vh` });

  return (
    <div ref={hostRef} className="relative md:motion-safe:h-[1440vh]">
      {/* Where each scroll comes to rest, and where the menu's links land. */}
      {STOPS.map((stopAt, index) => (
        <div
          key={stopAt.src}
          id={cinematic && "id" in stopAt ? stopAt.id : undefined}
          data-flight-stop=""
          data-flight-seconds={stopAt.seconds}
          className="absolute hidden md:motion-safe:block"
          style={stop(index)}
          aria-hidden
        />
      ))}

      <div className="md:motion-safe:sticky md:motion-safe:top-0 md:motion-safe:h-screen md:motion-safe:overflow-hidden">
        {cinematic ? (
          <div className="absolute inset-0" aria-hidden>
            {!drawn
              ? STOPS.slice(0, failed ? undefined : 3).map((still, index) => (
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
                <CityCanvas
                  progress={progress}
                  shot={shot}
                  signal={signal}
                  screen={monitor}
                  hostRef={hostRef}
                  onReady={onReady}
                  onFail={onFail}
                  onLost={onLost}
                />
              ) : null}
            </SceneBoundary>
          </div>
        ) : null}

        {cinematic ? (
          <div
            ref={monitor}
            className="pointer-events-none invisible absolute left-0 top-0 z-10 origin-top-left overflow-hidden opacity-0"
            style={MONITOR}
          >
            <ClaudeCodeTerminal screen play={atDesk} />
          </div>
        ) : null}

        <Panel
          index={0}
          id={cinematic ? undefined : "projects"}
          panels={panels}
          shade="top"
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
            shade="side"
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

        <Panel
          index={SKILLS}
          id={cinematic ? undefined : "skills"}
          panels={panels}
          className="pt-24 md:motion-safe:items-center md:motion-safe:pt-[13vh] md:motion-safe:text-center"
          shade="top"
        >
          <h2 className="font-display text-[clamp(3.25rem,11vw,9rem)] font-semibold leading-none tracking-[-0.04em] text-white">
            Skills
          </h2>
          <p className="mt-5 max-w-[70ch] text-base leading-relaxed text-white/80 md:text-lg">
            Fascinated by the world of technology, building and design.
          </p>
          <Still index={SKILLS} />
        </Panel>

        {/* On the train the logos speak for themselves; screen readers still get the names. */}
        {skillGroups.map((group, index) =>
          cinematic ? (
            <div key={group.title} className="sr-only">
              <h3>{group.title}</h3>
              <p>{group.description}</p>
              <ul>
                {group.logos.map((logo) => (
                  <li key={logo.name}>{logo.name}</li>
                ))}
              </ul>
            </div>
          ) : (
            <Panel key={group.title} index={SKILLS + 1 + index} panels={panels} shade="side" className="pt-2">
              <ul aria-label={group.title} className="mt-6 flex flex-wrap gap-3">
                {group.logos.map((logo) => (
                  <li key={logo.name} className="grid size-16 place-items-center rounded-2xl bg-[#e9ebee]">
                    <Image src={logo.icon} alt={logo.name} width={40} height={40} unoptimized />
                  </li>
                ))}
              </ul>
              <Still index={SKILLS + 1 + index} />
            </Panel>
          ),
        )}

        <Panel
          index={EXPERIENCE}
          id={cinematic ? undefined : "experience"}
          panels={panels}
          shade="side"
          className="pt-24 md:motion-safe:pt-24 lg:motion-safe:justify-center lg:motion-safe:pt-0"
        >
          <div className="max-w-xl lg:max-w-[min(25rem,28vw)]">
            <h2 className="font-display text-[clamp(2.75rem,5vw,4.75rem)] font-semibold leading-none tracking-[-0.035em] text-white">
              Experience
            </h2>
            <p className="mt-6 text-xl font-medium text-white md:text-2xl">{job.role}</p>
            <p className="mt-1.5 text-base text-white/85">{job.company}</p>
            <p className="mt-1.5 text-sm text-white/70">{job.period}</p>
          </div>
          <Still index={EXPERIENCE} />
          {/* The terminal types itself out; this is the same text for screen readers. */}
          <div className="sr-only">
            <p>{job.detail}</p>
            <ul>
              {job.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
          {cinematic ? null : (
            <div className="mt-6 max-w-[68rem]" aria-hidden>
              <ClaudeCodeTerminal />
            </div>
          )}
        </Panel>

        <Panel
          index={CONTACT}
          id={cinematic ? undefined : "contact"}
          panels={panels}
          shade="side"
          className="pt-24 md:motion-safe:pt-24 lg:motion-safe:justify-center lg:motion-safe:pt-[7vh]"
        >
          <div className="max-w-xl md:motion-safe:w-[min(27rem,42vw)]">
            <h2 className="font-display text-[clamp(2.75rem,min(5vw,9vh),4.75rem)] font-semibold leading-none tracking-[-0.035em] text-white">
              Contact
            </h2>
            <p className="mt-4 max-w-[46ch] text-[0.9375rem] leading-relaxed text-white/85">
              Open to developer roles and collaboration. If you have an opening, a project, or just want to talk
              software, write me at{" "}
              <a
                href={`mailto:${siteConfig.email}`}
                className="pointer-events-auto font-medium text-white underline decoration-white/40 underline-offset-4 transition-colors hover:decoration-white"
              >
                {siteConfig.email}
              </a>
              .
            </p>
            <ContactForm signal={signal} flying={cinematic && drawn} />
          </div>
          <Still index={CONTACT} />
        </Panel>

        <Panel index={HOME} panels={panels} shade="foot" className="pt-20 md:motion-safe:pt-0">
          <Still index={HOME} flush />
          <HomeFooter />
        </Panel>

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

/** Darkens the view behind the copy, and nowhere else. */
const SHADES = {
  top: "bg-[radial-gradient(ellipse_60%_46%_at_50%_24%,rgba(0,0,0,0.62),transparent)]",
  side: "bg-[linear-gradient(to_bottom,rgba(0,0,0,0.72),transparent_62%)] lg:bg-[linear-gradient(to_right,rgba(0,0,0,0.74),rgba(0,0,0,0.45)_28%,transparent_52%)]",
  foot: "bg-[linear-gradient(to_top,rgba(8,5,3,0.82),rgba(8,5,3,0.42)_24%,transparent_44%)]",
};

function Panel({
  index,
  id,
  panels,
  shade,
  away = false,
  className,
  children,
}: {
  index: number;
  id?: string;
  panels: React.RefObject<(HTMLElement | null)[]>;
  shade: keyof typeof SHADES;
  /** Fades the copy out while a case study takes its place. */
  away?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      id={id}
      ref={(node) => {
        panels.current[index] = node;
      }}
      className={cn(
        "relative flex flex-col px-4 sm:px-6 md:px-10 lg:px-14 md:motion-safe:pointer-events-none md:motion-safe:absolute md:motion-safe:inset-0",
        className,
      )}
    >
      <div aria-hidden className={cn("absolute inset-0 -z-10 hidden md:motion-safe:block", SHADES[shade])} />
      <div
        inert={away}
        className={cn(
          "contents",
          shade === "side" && "md:motion-safe:block md:motion-safe:transition-[opacity,transform] md:motion-safe:duration-500",
          away && "md:motion-safe:-translate-y-6 md:motion-safe:opacity-0",
        )}
      >
        {children}
      </div>
    </div>
  );
}

function Still({ index, flush = false }: { index: number; flush?: boolean }) {
  return (
    <Image
      src={STOPS[index].src}
      alt={STOPS[index].alt}
      width={1440}
      height={810}
      sizes="(max-width: 767px) 100vw, 1100px"
      className={cn(
        "h-auto max-w-[68rem] md:motion-safe:hidden",
        flush ? "-mx-4 w-[calc(100%+2rem)] max-w-none sm:-mx-6 sm:w-[calc(100%+3rem)] md:-mx-10 md:w-[calc(100%+5rem)] lg:-mx-14 lg:w-[calc(100%+7rem)]" : "mt-9 w-full",
      )}
    />
  );
}
