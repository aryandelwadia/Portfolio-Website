"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { skillGroups } from "@/constants/portfolio";
import { CURSOR_IGNORE_ATTR } from "@/lib/cursor";
import { cn } from "@/lib/cn";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";

let registered = false;

const INTRO =
  "Fascinated by the world of technology, building and design.";

type Panel =
  | { kind: "intro" }
  | { kind: "skill"; index: number; title: string; description: string; skills: string[] };

/**
 * Skills — big title + full-bleed square strip.
 * Strip scrubs horizontally (right → left), then the stage releases.
 */
export function SkillsSection() {
  const reduced = useReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const pinScroll = isDesktop && !reduced;

  const runwayRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const panels: Panel[] = [
    { kind: "intro" },
    ...skillGroups.map((group, index) => ({
      kind: "skill" as const,
      index,
      title: group.title,
      description: group.description,
      skills: group.skills,
    })),
  ];

  useEffect(() => {
    const runway = runwayRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!runway || !viewport || !track || !pinScroll) return;

    if (!registered) {
      gsap.registerPlugin(ScrollTrigger);
      registered = true;
    }

    const shift = () => Math.max(0, track.scrollWidth - viewport.clientWidth);

    gsap.set(track, { x: 0 });

    const tween = gsap.to(track, {
      x: () => -shift(),
      ease: "none",
      scrollTrigger: {
        trigger: runway,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.8,
        invalidateOnRefresh: true,
      },
    });

    const refresh = () => ScrollTrigger.refresh();
    requestAnimationFrame(refresh);
    const t = window.setTimeout(refresh, 120);

    return () => {
      window.clearTimeout(t);
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set(track, { clearProps: "transform" });
    };
  }, [pinScroll]);

  return (
    <section id="skills" className="relative scroll-mt-28 bg-[var(--bg)] text-[var(--ink)]">
      <div
        ref={runwayRef}
        className="relative w-full"
        style={pinScroll ? { height: "280vh" } : undefined}
      >
        <div
          className={cn(
            "flex w-full flex-col bg-[var(--bg)]",
            pinScroll && "sticky top-0 h-[100svh] overflow-hidden",
          )}
        >
          {/* Clear the fixed navbar */}
          <div className="flex min-h-0 flex-1 flex-col pt-24 md:pt-28">
            <header className="shrink-0 px-5 pb-6 sm:px-8 sm:pb-8 md:px-10 md:pb-10">
              <h2 className="text-center font-display text-[clamp(3.25rem,12vw,8rem)] font-bold leading-none tracking-[-0.06em] text-[var(--ink)]">
                Skills
              </h2>
            </header>

            <div
              className="flex min-h-0 flex-1 flex-col justify-end pb-[max(1.5rem,4vh)] md:justify-center md:pb-0"
              {...{ [CURSOR_IGNORE_ATTR]: "" }}
            >
              {/*
                Full-bleed strip. Each panel is square:
                width ≈ 42vw so intro + ~1.5 skills show (like the reference).
              */}
              <div
                ref={viewportRef}
                className="w-full overflow-hidden border-y border-[var(--ink)]"
              >
                <div
                  ref={trackRef}
                  className={cn(
                    "flex will-change-transform",
                    !pinScroll && "flex-col md:flex-row",
                  )}
                >
                  {panels.map((panel) => (
                    <article
                      key={panel.kind === "intro" ? "intro" : panel.title}
                      className={cn(
                        "flex shrink-0 flex-col justify-between border-r border-[var(--ink)] p-5 last:border-r-0 sm:p-6 md:p-7",
                        // Square panels, reference scale — not a tiny centered cluster
                        pinScroll
                          ? "aspect-square w-[min(42vw,70vh)]"
                          : "min-h-[16rem] w-full border-b md:aspect-square md:w-[min(42vw,70vh)] md:border-b-0",
                      )}
                    >
                      {panel.kind === "intro" ? (
                        <>
                          <p className="max-w-[18rem] font-display text-[clamp(1.3rem,2.5vw,1.8rem)] font-semibold leading-[1.2] tracking-[-0.03em] text-[var(--ink)]">
                            {INTRO}
                          </p>
                          <p className="text-xs font-medium uppercase tracking-[0.22em] text-[var(--muted-soft)] sm:text-sm">
                            Scroll to explore
                          </p>
                        </>
                      ) : (
                        <>
                          <span className="font-display text-[clamp(3.25rem,7vw,5.25rem)] font-bold leading-none tracking-[-0.05em] text-[var(--ink)]">
                            {panel.index + 1}
                          </span>
                          <div>
                            <h3 className="font-display text-[clamp(1.15rem,1.8vw,1.45rem)] font-bold uppercase leading-tight tracking-[0.04em] text-[var(--ink)]">
                              {panel.title}
                            </h3>
                            <p className="mt-3 max-w-[20rem] text-base leading-relaxed text-[var(--muted)]">
                              {panel.description}
                            </p>
                            <ul className="mt-4 flex flex-wrap gap-1.5">
                              {panel.skills.map((skill) => (
                                <li
                                  key={skill}
                                  className="border border-[var(--ink)]/20 px-2.5 py-1 text-xs uppercase tracking-[0.08em] text-[var(--muted)] sm:text-[13px]"
                                >
                                  {skill}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
