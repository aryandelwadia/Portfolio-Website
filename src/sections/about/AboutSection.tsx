"use client";

import { useRef } from "react";
import { aboutPhases, profile } from "@/constants/portfolio";
import { ScrollBrightenText } from "@/components/animations/ScrollBrightenText";
import { AboutGlobe } from "@/components/three/AboutGlobe";
import { TechMarquee } from "@/components/ui/TechMarquee";
import { cn } from "@/lib/cn";

/**
 * About — black stage, scroll-brighten intro, sticky phase cards, scroll-driven globe behind.
 */
export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative scroll-mt-28 overflow-x-clip bg-black pb-6 sm:pb-8 lg:pb-10"
    >
      <div className="relative z-10 flex min-h-[100svh] flex-col justify-center px-4 py-24 sm:px-6 sm:py-28 md:px-10 lg:px-14 lg:py-32">
        <AboutGlobe sectionRef={sectionRef} />

        <div className="relative z-10 mx-auto w-full max-w-[90rem]">
          <div className="space-y-8 sm:space-y-10 md:space-y-12">
            <h2 className="font-display text-[clamp(1.75rem,4.5vw,2.75rem)] font-semibold leading-none tracking-[-0.04em] text-[var(--ink)]">
              About
            </h2>

            <ScrollBrightenText
              text={profile.intro}
              highlight="end-to-end web apps"
              className="w-full max-w-none text-[clamp(2.4rem,5.8vw,4.75rem)] font-display font-semibold leading-[1.1] tracking-[-0.035em]"
            />
          </div>
        </div>
      </div>

      <div className="relative z-10 mt-8 px-4 sm:mt-12 sm:px-6 md:mt-16 md:px-10 lg:px-14">
        {aboutPhases.map((phase, index) => {
          const blue = index % 2 === 1;
          const isLast = index === aboutPhases.length - 1;
          const phaseLabel = String(index + 1).padStart(2, "0");

          return (
            <article
              key={phase.title}
              className={cn(
                "sticky flex min-h-[min(72vh,40rem)] flex-col justify-between rounded-[1.35rem] px-7 py-10 sm:min-h-[min(78vh,44rem)] sm:rounded-[1.75rem] sm:px-12 sm:py-12 md:px-16 md:py-14 lg:px-20 lg:py-16",
                blue
                  ? "bg-[var(--accent)] text-white"
                  : "bg-[#121212] text-[#f4f4f5]",
                !isLast && "mb-0",
                isLast && "mb-0 rounded-b-[1.35rem] sm:rounded-b-[1.75rem]",
              )}
              style={{
                top: `calc(5rem + ${index * 0.55}rem)`,
                zIndex: index + 1,
              }}
            >
              <div className="flex items-start justify-between gap-4">
                <span
                  className={cn(
                    "inline-flex rounded-full border px-3 py-1 text-[10px] font-medium uppercase tracking-[0.22em] sm:text-[11px]",
                    blue ? "border-white/35 text-white/85" : "border-white/20 text-white/70",
                  )}
                >
                  Phase /{phaseLabel}
                </span>
                <span
                  className={cn(
                    "mt-1 size-2.5 shrink-0 rounded-full sm:size-3",
                    blue ? "bg-white" : "bg-[var(--accent)]",
                  )}
                  aria-hidden
                />
              </div>

              <div className="mt-12 max-w-4xl sm:mt-16 md:mt-20">
                <h3
                  className={cn(
                    "font-display text-[clamp(2.4rem,7vw,5.5rem)] font-semibold leading-[0.95] tracking-[-0.04em]",
                    blue ? "text-black" : "text-[var(--accent-soft)]",
                  )}
                >
                  {phase.title}
                </h3>
                <p
                  className={cn(
                    "mt-6 max-w-2xl text-base leading-relaxed sm:mt-7 sm:text-lg md:text-xl md:leading-8",
                    blue ? "text-white/80" : "text-white/55",
                  )}
                >
                  {phase.body}
                </p>
              </div>

              <div
                className={cn(
                  "mt-14 h-px w-full sm:mt-16 md:mt-20",
                  blue ? "bg-white/25" : "bg-white/12",
                )}
                aria-hidden
              />
            </article>
          );
        })}
      </div>

      <div className="relative z-10 mt-8 sm:mt-10 md:mt-12">
        <TechMarquee />
      </div>
    </section>
  );
}
