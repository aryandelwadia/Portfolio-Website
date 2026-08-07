"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { Code2 } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollBrightenText } from "@/components/animations/ScrollBrightenText";
import { MagneticButton, MagneticShell } from "@/components/common/MagneticButton";
import { Badge } from "@/components/ui/badge";
import { Modal, ModalContent, ModalTrigger } from "@/components/ui/modal";
import { projects } from "@/constants/portfolio";
import type { Project } from "@/types/portfolio";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";

let registered = false;

const PROJECTS_INTRO =
  "Selected full-stack systems shaped like real products — clear architecture, usable flows, and code built to ship.";

function ProjectCard({
  project,
  index,
  layered,
}: {
  project: Project;
  index: number;
  /** Absolute layers for horizontal scrub; otherwise stacked in document flow. */
  layered: boolean;
}) {
  const blue = index % 2 === 1;
  const phaseLabel = String(index + 1).padStart(2, "0");

  return (
    <Modal>
      <article
        data-project-card
        className={cn(
          "flex flex-col justify-between overflow-hidden rounded-[1.35rem] px-7 py-10 sm:rounded-[1.75rem] sm:px-12 sm:py-12 md:px-16 md:py-14 lg:px-20 lg:py-16",
          layered
            ? "absolute inset-0 will-change-transform"
            : "relative mb-6 min-h-[min(78vh,46rem)] last:mb-0",
          blue ? "bg-[var(--accent)] text-white" : "bg-[#121212] text-[#f4f4f5]",
        )}
        style={{ zIndex: index + 1 }}
      >
        <div className="flex items-start justify-between gap-4">
          <span
            className={cn(
              "inline-flex rounded-full border px-3 py-1 text-[10px] font-medium uppercase tracking-[0.22em] sm:text-[11px]",
              blue ? "border-white/35 text-white/85" : "border-white/20 text-white/70",
            )}
          >
            Project /{phaseLabel}
          </span>
          <span
            className={cn(
              "mt-1 size-2.5 shrink-0 rounded-full sm:size-3",
              blue ? "bg-white" : "bg-[var(--accent)]",
            )}
            aria-hidden
          />
        </div>

        <div className="mt-8 grid min-h-0 flex-1 gap-8 lg:mt-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-end lg:gap-12">
          <div className="max-w-3xl overflow-auto">
            <p
              className={cn(
                "text-xs font-medium uppercase tracking-[0.2em]",
                blue ? "text-black/75" : "text-[var(--accent-soft)]",
              )}
            >
              {project.type}
            </p>
            <h3
              className={cn(
                "mt-3 font-display text-[clamp(2.2rem,6vw,4.75rem)] font-semibold leading-[0.95] tracking-[-0.04em]",
                blue ? "text-black" : "text-[var(--accent-soft)]",
              )}
            >
              {project.title}
            </h3>
            <p
              className={cn(
                "mt-5 max-w-xl text-base leading-relaxed sm:mt-6 sm:text-lg md:text-xl md:leading-8",
                blue ? "text-white/80" : "text-white/55",
              )}
            >
              {project.summary}
            </p>

            <ul className="mt-6 space-y-2.5">
              {project.points.map((point) => (
                <li
                  key={point}
                  className={cn(
                    "flex gap-3 text-sm leading-6 sm:text-base",
                    blue ? "text-white/90" : "text-[#f4f4f5]",
                  )}
                >
                  <span
                    className={cn(
                      "mt-2 size-1.5 shrink-0 rounded-full",
                      blue ? "bg-white" : "bg-[var(--accent)]",
                    )}
                    aria-hidden
                  />
                  {point}
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap gap-2">
              {project.stack.map((item) => (
                <span
                  key={item}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium tracking-wide",
                    blue
                      ? "border-white/30 bg-white/10 text-white"
                      : "border-[var(--border)] bg-[var(--panel)] text-[var(--muted)]",
                  )}
                >
                  {item}
                </span>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <MagneticButton
                href={project.href}
                label="Source"
                target="_blank"
                rel="noopener noreferrer"
                icon={<Code2 size={16} />}
                cursorLabel="GitHub"
                className={cn(
                  "px-4 py-2.5",
                  blue &&
                    "!bg-white !text-[#2563eb] hover:!bg-white/90 hover:!text-[#1d4ed8]",
                )}
              />
              <MagneticShell>
                <ModalTrigger asChild>
                  <button
                    type="button"
                    className={cn(
                      "group inline-flex items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-all duration-300 active:scale-[0.98]",
                      blue
                        ? "border-white/40 bg-transparent text-white hover:bg-white/10"
                        : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--ink)] hover:border-[var(--ink)]/30",
                    )}
                    data-cursor="Open"
                  >
                    Case study
                  </button>
                </ModalTrigger>
              </MagneticShell>
            </div>
          </div>

          <div
            className={cn(
              "relative overflow-hidden rounded-2xl border",
              blue ? "border-white/20" : "border-[var(--border)]",
            )}
          >
            <div className="relative aspect-[16/11]">
              <Image
                src={project.image}
                alt={`${project.title} preview`}
                fill
                className="object-cover object-top"
                sizes="(min-width: 1024px) 40vw, 100vw"
              />
            </div>
          </div>
        </div>

        <div
          className={cn("mt-10 h-px w-full sm:mt-12", blue ? "bg-white/25" : "bg-white/12")}
          aria-hidden
        />
      </article>

      <ModalContent title={project.title}>
        <ProjectCaseStudy project={project} />
      </ModalContent>
    </Modal>
  );
}

function ProjectCaseStudy({ project }: { project: Project }) {
  return (
    <>
      <div className="relative mb-6 aspect-[16/9] overflow-hidden rounded-2xl border border-[var(--border)]">
        <Image src={project.image} alt="" fill className="object-cover object-top" sizes="90vw" />
      </div>

      <p className="text-sm uppercase tracking-[0.18em] text-[var(--accent)]">{project.type}</p>
      <p className="mt-4 text-base leading-7 text-[var(--muted)]">{project.overview}</p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div>
          <h4 className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--ink)]">Challenge</h4>
          <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{project.challenge}</p>
        </div>
        <div>
          <h4 className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--ink)]">Approach</h4>
          <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{project.approach}</p>
        </div>
      </div>

      <div className="mt-10">
        <h4 className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--ink)]">What shipped</h4>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {project.features.map((feature) => (
            <li key={feature.title} className="border-t border-[var(--border)] pt-4">
              <p className="text-sm font-medium text-[var(--ink)]">{feature.title}</p>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{feature.detail}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-10">
        <h4 className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--ink)]">Technical work</h4>
        <ul className="mt-4 space-y-2.5">
          {project.technical.map((item) => (
            <li key={item} className="flex gap-3 text-sm leading-6 text-[var(--muted)]">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--accent)]" aria-hidden />
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-10">
        <h4 className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--ink)]">Outcomes</h4>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {project.outcomes.map((item) => (
            <li
              key={item}
              className="rounded-xl border border-[var(--border)] bg-[var(--panel)] px-4 py-3 text-sm leading-6 text-[var(--ink)]"
              data-cursor="Note"
            >
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {project.stack.map((item) => (
          <Badge key={item}>{item}</Badge>
        ))}
      </div>

      <div className="mt-8">
        <MagneticButton
          href={project.href}
          label="View on GitHub"
          target="_blank"
          rel="noopener noreferrer"
          cursorLabel="GitHub"
          className="px-5 py-3"
        />
      </div>
    </>
  );
}

/**
 * Projects — black stage, brighten intro, cards slide in right → left on scroll.
 */
export function ProjectsSection() {
  const reduced = useReducedMotion();
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const runway = runwayRef.current;
    const stage = stageRef.current;
    if (!runway || !stage || reduced) return;

    const cards = Array.from(stage.querySelectorAll<HTMLElement>("[data-project-card]"));
    if (cards.length < 2) return;

    if (!registered) {
      gsap.registerPlugin(ScrollTrigger);
      registered = true;
    }

    gsap.set(cards[0], { xPercent: 0 });
    gsap.set(cards.slice(1), { xPercent: 100 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: runway,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.85,
        invalidateOnRefresh: true,
      },
    });

    cards.slice(1).forEach((card) => {
      tl.to(card, { xPercent: 0, ease: "none", duration: 1 }, ">");
    });
    tl.to({}, { duration: 0.2 });

    const refresh = () => ScrollTrigger.refresh();
    requestAnimationFrame(refresh);
    const t = window.setTimeout(refresh, 120);

    return () => {
      window.clearTimeout(t);
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [reduced]);

  const slideCount = Math.max(projects.length - 1, 1);
  const layered = !reduced;

  return (
    <section
      id="projects"
      className="relative scroll-mt-28 overflow-x-clip bg-black pt-24 pb-10 sm:pt-28 sm:pb-12 md:pt-32 lg:pt-36 lg:pb-14"
    >
      <div className="relative mx-auto max-w-[90rem] px-4 sm:px-6 md:px-10 lg:px-14">
        <div className="space-y-8 sm:space-y-10 md:space-y-12">
          <h2 className="font-display text-[clamp(1.75rem,4.5vw,2.75rem)] font-semibold leading-none tracking-[-0.04em] text-[var(--ink)]">
            Projects
          </h2>

          <ScrollBrightenText
            text={PROJECTS_INTRO}
            highlight="full-stack systems"
            className="w-full max-w-none text-[clamp(2.4rem,5.8vw,4.75rem)] font-display font-semibold leading-[1.1] tracking-[-0.035em]"
          />
        </div>
      </div>

      <div
        ref={runwayRef}
        className="relative mt-20 px-4 sm:mt-24 sm:px-6 md:mt-28 md:px-10 lg:mt-32 lg:px-14"
        style={layered ? { height: `${115 + slideCount * 95}vh` } : undefined}
      >
        <div
          className={cn(
            layered &&
              "sticky top-[4.75rem] z-10 h-[calc(100svh-5.5rem)] sm:top-[5rem] sm:h-[calc(100svh-6rem)]",
          )}
        >
          <div
            ref={stageRef}
            className={cn(
              "relative w-full",
              layered && "h-full overflow-hidden rounded-[1.35rem] sm:rounded-[1.75rem]",
            )}
          >
            {projects.map((project, index) => (
              <ProjectCard
                key={project.title}
                project={project}
                index={index}
                layered={layered}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
