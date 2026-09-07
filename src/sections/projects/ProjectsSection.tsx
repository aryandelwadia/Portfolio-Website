"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, Code2 } from "lucide-react";
import gsap from "gsap";
import { useLenis } from "lenis/react";
import { motion } from "motion/react";
import { MagneticButton, MagneticShell } from "@/components/common/MagneticButton";
import { Badge } from "@/components/ui/badge";
import { KeywordMarquee } from "@/components/ui/KeywordMarquee";
import { projects } from "@/constants/portfolio";
import type { Project } from "@/types/portfolio";
import { cn } from "@/lib/cn";
import { CURSOR_IGNORE_ATTR } from "@/lib/cursor";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const KEYWORD_LIMIT = 5;
const PANEL_COUNT = 5;

function highlightStack(stack: string[]) {
  return stack.slice(0, KEYWORD_LIMIT);
}

function ProjectRevealOverlay({
  project,
  reduced,
  onClosed,
}: {
  project: Project;
  reduced: boolean;
  onClosed: () => void;
}) {
  const lenis = useLenis();
  const panelsRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const wipeLayerRef = useRef<HTMLDivElement>(null);
  const modalShellRef = useRef<HTMLDivElement>(null);
  const modalContentRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const closingRef = useRef(false);
  const interactiveRef = useRef(reduced);
  const onClosedRef = useRef(onClosed);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    onClosedRef.current = onClosed;
  }, [onClosed]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
      lenis?.start();
      timelineRef.current?.kill();
    };
  }, [lenis]);

  const getPanels = () =>
    panelsRef.current ? Array.from(panelsRef.current.querySelectorAll<HTMLElement>("[data-panel]")) : [];

  useLayoutEffect(() => {
    if (!mounted) return;

    const modalShell = modalShellRef.current;
    const modalContent = modalContentRef.current;

    if (reduced) {
      interactiveRef.current = true;
      gsap.set(modalShell, { autoAlpha: 1, pointerEvents: "auto" });
      gsap.set(modalContent, { autoAlpha: 1, y: 0 });
      return;
    }

    const panels = getPanels();
    const title = titleRef.current;
    const wipeLayer = wipeLayerRef.current;
    if (!panels.length || !title || !wipeLayer || !modalShell || !modalContent) return;

    timelineRef.current?.kill();
    closingRef.current = false;
    interactiveRef.current = false;

    // Same wipe as the first working version: scaleY from top, then out from bottom.
    gsap.set(wipeLayer, { autoAlpha: 1 });
    gsap.set(panels, { scaleY: 0, transformOrigin: "50% 0%" });
    gsap.set(title, { autoAlpha: 0, y: 28 });
    gsap.set(modalShell, { autoAlpha: 0, pointerEvents: "none" });
    gsap.set(modalContent, { autoAlpha: 0, y: 28 });

    const tl = gsap.timeline({
      defaults: { ease: "power3.inOut" },
      onComplete: () => {
        interactiveRef.current = true;
        timelineRef.current = null;
      },
    });
    timelineRef.current = tl;

    tl.to(panels, {
      scaleY: 1,
      duration: 0.55,
      stagger: 0.1,
    })
      .to(title, {
        autoAlpha: 1,
        y: 0,
        duration: 0.55,
        ease: "power3.out",
      })
      .to({}, { duration: 0.5 })
      .to(title, {
        autoAlpha: 0,
        y: -18,
        duration: 0.35,
        ease: "power2.in",
      })
      .set(modalShell, { autoAlpha: 1 })
      .set(panels, { transformOrigin: "50% 100%" })
      .to(panels, {
        scaleY: 0,
        duration: 0.5,
        stagger: 0.08,
      })
      .set(wipeLayer, { autoAlpha: 0 })
      .set(modalShell, { pointerEvents: "auto" })
      .to(modalContent, {
        autoAlpha: 1,
        y: 0,
        duration: 0.55,
        ease: "power3.out",
      });

    return () => {
      tl.kill();
      if (timelineRef.current === tl) timelineRef.current = null;
    };
  }, [mounted, reduced, project.title]);

  const playClose = () => {
    if (closingRef.current || !interactiveRef.current) return;
    closingRef.current = true;
    interactiveRef.current = false;

    if (reduced) {
      onClosedRef.current();
      return;
    }

    timelineRef.current?.kill();

    const panels = getPanels();
    const title = titleRef.current;
    const wipeLayer = wipeLayerRef.current;
    const modalShell = modalShellRef.current;
    const modalContent = modalContentRef.current;
    if (!panels.length || !title || !wipeLayer || !modalShell || !modalContent) {
      onClosedRef.current();
      return;
    }

    gsap.set(wipeLayer, { autoAlpha: 1 });
    gsap.set(panels, { scaleY: 0, transformOrigin: "50% 0%" });
    gsap.set(title, { autoAlpha: 0, y: 28 });
    gsap.set(modalShell, { pointerEvents: "none" });

    const tl = gsap.timeline({
      defaults: { ease: "power3.inOut" },
      onComplete: () => {
        timelineRef.current = null;
        onClosedRef.current();
      },
    });
    timelineRef.current = tl;

    tl.to(modalContent, {
      autoAlpha: 0,
      y: 20,
      duration: 0.3,
      ease: "power2.in",
    })
      .to(
        panels,
        {
          scaleY: 1,
          duration: 0.55,
          stagger: 0.1,
        },
        "-=0.05",
      )
      .set(modalShell, { autoAlpha: 0 })
      .to(
        title,
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.45,
          ease: "power3.out",
        },
        "-=0.12",
      )
      .to({}, { duration: 0.4 })
      .to(title, {
        autoAlpha: 0,
        y: -18,
        duration: 0.3,
        ease: "power2.in",
      })
      .set(panels, { transformOrigin: "50% 100%" })
      .to(panels, {
        scaleY: 0,
        duration: 0.5,
        stagger: 0.08,
      });
  };

  const playCloseRef = useRef(playClose);
  playCloseRef.current = playClose;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") playCloseRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[90]"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} project details`}
    >
      <div
        ref={modalShellRef}
        className="absolute inset-0 z-10 overflow-y-auto overscroll-contain bg-black"
        data-lenis-prevent
      >
        <div
          ref={modalContentRef}
          className="mx-auto min-h-full w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10 md:px-10 md:py-14"
        >
          <MagneticShell>
            <button
              type="button"
              onClick={playClose}
              className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white"
              data-cursor="Back"
            >
              <ArrowLeft size={16} />
              Back
            </button>
          </MagneticShell>

          <ProjectCaseStudy project={project} />
        </div>
      </div>

      {!reduced && (
        <div ref={wipeLayerRef} className="pointer-events-none absolute inset-0 z-20" aria-hidden>
          <div ref={panelsRef} className="absolute inset-0 flex">
            {Array.from({ length: PANEL_COUNT }, (_, index) => (
              <div
                key={index}
                data-panel
                className="h-full flex-1 origin-top bg-[#1c1c1c] will-change-transform"
                style={{ transform: "scaleY(0)" }}
              />
            ))}
          </div>
          <div className="absolute inset-0 z-10 grid place-items-center px-6">
            <h2
              ref={titleRef}
              className="font-display text-[clamp(2.75rem,10vw,7rem)] font-semibold leading-none tracking-[-0.05em] text-white"
            >
              {project.title}
            </h2>
          </div>
        </div>
      )}
    </div>,
    document.body,
  );
}

function ProjectCaseStudy({ project }: { project: Project }) {
  return (
    <>
      <div className="relative mb-8 aspect-[16/9] overflow-hidden rounded-2xl border border-white/15">
        <Image
          src={project.image}
          alt={`${project.title} preview`}
          fill
          className="object-cover object-top"
          sizes="90vw"
        />
      </div>

      <p className="text-sm uppercase tracking-[0.18em] text-[var(--accent-soft)]">{project.type}</p>
      <h3 className="mt-3 font-display text-[clamp(2rem,5vw,3.5rem)] font-semibold tracking-[-0.04em] text-white">
        {project.title}
      </h3>
      <p className="mt-4 max-w-3xl text-base leading-7 text-white/65">{project.overview}</p>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <div>
          <h4 className="text-xs font-medium uppercase tracking-[0.18em] text-white">Challenge</h4>
          <p className="mt-3 text-sm leading-7 text-white/60">{project.challenge}</p>
        </div>
        <div>
          <h4 className="text-xs font-medium uppercase tracking-[0.18em] text-white">Approach</h4>
          <p className="mt-3 text-sm leading-7 text-white/60">{project.approach}</p>
        </div>
      </div>

      <div className="mt-12">
        <h4 className="text-xs font-medium uppercase tracking-[0.18em] text-white">What shipped</h4>
        <ul className="mt-5 grid gap-5 sm:grid-cols-2">
          {project.features.map((feature) => (
            <li key={feature.title} className="border-t border-white/15 pt-4">
              <p className="text-sm font-medium text-white">{feature.title}</p>
              <p className="mt-2 text-sm leading-6 text-white/55">{feature.detail}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-12">
        <h4 className="text-xs font-medium uppercase tracking-[0.18em] text-white">Technical work</h4>
        <ul className="mt-4 space-y-2.5">
          {project.technical.map((item) => (
            <li key={item} className="flex gap-3 text-sm leading-6 text-white/60">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--accent)]" aria-hidden />
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-12">
        <h4 className="text-xs font-medium uppercase tracking-[0.18em] text-white">Outcomes</h4>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {project.outcomes.map((item) => (
            <li
              key={item}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm leading-6 text-white/85"
              data-cursor="Note"
            >
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {project.stack.map((item) => (
          <Badge key={item} className="border-white/20 bg-white/5 text-white/75">
            {item}
          </Badge>
        ))}
      </div>

      <div className="mt-10">
        <MagneticButton
          href={project.href}
          label="View on GitHub"
          target="_blank"
          rel="noopener noreferrer"
          icon={<Code2 size={16} />}
          cursorLabel="GitHub"
          className="px-5 py-3"
        />
      </div>
    </>
  );
}

function ProjectRow({
  project,
  index,
  active,
  onHover,
  onLeave,
  onOpen,
}: {
  project: Project;
  index: number;
  active: boolean;
  onHover: () => void;
  onLeave: () => void;
  onOpen: () => void;
}) {
  const keywords = highlightStack(project.stack);
  const phaseLabel = String(index + 1).padStart(2, "0");

  return (
    <article
      role="button"
      tabIndex={0}
      aria-label={`Open ${project.title} case study`}
      {...{ [CURSOR_IGNORE_ATTR]: "" }}
      className={cn(
        "group relative cursor-pointer border border-white/10 bg-white/[0.03] transition-colors duration-300",
        active && "border-white/25 bg-white/[0.06]",
      )}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen();
        }
      }}
    >
      <div
        className={cn(
          "relative flex items-start px-5 py-8 sm:px-8 sm:py-10 md:items-center md:px-10 md:py-12 lg:px-14",
          "gap-6 sm:gap-8 md:gap-10",
          "transition-[gap] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          active && "!gap-0",
        )}
      >
        <motion.span
          initial={false}
          animate={{
            opacity: active ? 0 : 1,
            maxWidth: active ? 0 : 40,
            x: active ? -8 : 0,
          }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="shrink-0 overflow-hidden font-display text-sm font-medium tracking-[0.18em] text-white/45 md:pt-2"
          aria-hidden={active}
        >
          <span className="inline-block whitespace-nowrap">{phaseLabel}</span>
        </motion.span>

        <div className="min-w-0 flex-1 md:pr-[min(42%,22rem)]">
          <h3 className="font-display text-[clamp(1.85rem,4.5vw,3.75rem)] font-semibold leading-[0.95] tracking-[-0.04em] text-white">
            {project.title}
          </h3>
          <p className="sr-only">
            {project.type}. {project.summary} {project.overview}
          </p>

          <ul className="mt-5 flex flex-wrap gap-2">
            {keywords.map((item) => (
              <li key={item}>
                <span className="inline-flex rounded-full border border-white/35 px-3 py-1 text-[11px] font-medium lowercase tracking-[0.04em] text-white/80 sm:text-xs">
                  {item}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <motion.div
        aria-hidden
        initial={false}
        animate={{
          opacity: active ? 1 : 0,
          y: active ? 0 : 24,
          rotate: active ? -6 : -2,
          scale: active ? 1 : 0.92,
        }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute right-[6%] top-1/2 z-20 hidden w-[min(42%,22rem)] -translate-y-1/2 overflow-hidden rounded-xl border border-white/20 bg-black shadow-[0_24px_80px_rgba(0,0,0,0.55)] md:block"
      >
        <span className="relative block aspect-[16/11]">
          <Image
            src={project.image}
            alt=""
            fill
            className="object-cover object-top"
            sizes="(min-width: 768px) 22rem, 0px"
          />
        </span>
      </motion.div>
    </article>
  );
}

/**
 * Projects — centered title, list rows with hover preview + wipe into case study.
 */
export function ProjectsSection() {
  const reduced = useReducedMotion();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  return (
    <section
      id="projects"
      className="relative scroll-mt-28 overflow-x-clip bg-black pt-24 pb-10 sm:pt-28 sm:pb-12 md:pt-32 lg:pt-36 lg:pb-14"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-24 -z-0 mx-auto h-[28rem] max-w-4xl rounded-full bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.18),transparent_70%)] blur-2xl"
      />

      <div className="relative mx-auto max-w-[90rem] px-4 sm:px-6 md:px-10 lg:px-14">
        <h2 className="text-center font-display text-[clamp(3rem,12vw,8.5rem)] font-semibold leading-none tracking-[-0.05em] text-white">
          Projects
        </h2>

        <div className="relative mt-16 space-y-4 sm:mt-20 sm:space-y-5 md:mt-24">
          {projects.map((project, index) => (
            <ProjectRow
              key={project.title}
              project={project}
              index={index}
              active={hoveredIndex === index}
              onHover={() => setHoveredIndex(index)}
              onLeave={() => setHoveredIndex((current) => (current === index ? null : current))}
              onOpen={() => setActiveProject(project)}
            />
          ))}
        </div>

        <nav className="sr-only" aria-label="Project repositories">
          <ul>
            {projects.map((project) => (
              <li key={project.title}>
                <a href={project.href} rel="noopener noreferrer">
                  {project.title} source code on GitHub
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="relative mt-12 sm:mt-16 md:mt-20">
        <KeywordMarquee />
      </div>

      {activeProject && (
        <ProjectRevealOverlay
          project={activeProject}
          reduced={reduced}
          onClosed={() => setActiveProject(null)}
        />
      )}
    </section>
  );
}
