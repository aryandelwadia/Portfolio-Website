"use client";

import { profile, cockpitStats } from "@/constants/portfolio";
import { TechMarquee } from "@/components/ui/TechMarquee";

/**
 * About content for the pinned 100vh black stage.
 * Each `data-pin-item` enters one-by-one while the panel is sticky.
 */
export function AboutSection() {
  return (
    <section id="about" className="scroll-mt-28 py-10 sm:py-12 lg:py-16">
      <div className="mx-auto flex w-full max-w-6xl flex-col justify-center px-5 sm:px-6">
        <div className="grid gap-8 sm:gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div className="space-y-6 sm:space-y-8">
            <div data-pin-item>
              <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-[var(--muted-soft)]">
                <span className="accent-dot" />
                About
              </div>
              <h2 className="mt-4 max-w-3xl font-display text-[1.75rem] font-semibold leading-[1.08] tracking-tight text-[var(--ink)] sm:text-3xl md:text-5xl">
                Precision in craft.
                <br />
                Clarity in systems.
              </h2>
            </div>

            <p data-pin-item className="max-w-xl text-sm leading-relaxed text-[var(--muted)] md:text-base">
              {profile.intro}
            </p>

            <div data-pin-item className="grid gap-2">
              {cockpitStats.map((stat) => (
                <div
                  key={stat.label}
                  className="flex items-center justify-between gap-4 border-b border-[var(--border)] py-3"
                >
                  <span className="shrink-0 text-[10px] uppercase tracking-[0.16em] text-[var(--muted-soft)] md:text-xs">
                    {stat.label}
                  </span>
                  <span className="text-right text-sm font-medium text-[var(--ink)]">
                    {stat.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4 sm:space-y-5 md:pt-2">
            {profile.bio.map((paragraph) => (
              <p
                key={paragraph.slice(0, 24)}
                data-pin-item
                className="text-sm leading-7 text-[var(--muted)] md:text-base md:leading-8"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </div>

      <div data-pin-item className="mt-10 sm:mt-14 lg:mt-28 xl:mt-32">
        <TechMarquee />
      </div>
    </section>
  );
}
