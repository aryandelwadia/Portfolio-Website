"use client";

import { FadeIn } from "@/components/animations/FadeIn";
import { SectionHeading } from "@/components/common/SectionHeading";
import { cockpitStats, profile } from "@/constants/portfolio";

export function AboutSection() {
  return (
    <section id="about" className="mx-auto max-w-6xl scroll-mt-28 px-6 py-20 md:py-28">
      <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div>
          <SectionHeading
            eyebrow="About"
            title={
              <>
                Precision in craft.
                <br />
                Clarity in systems.
              </>
            }
            description={profile.intro}
          />
          <FadeIn className="mt-10 grid gap-3">
            {cockpitStats.map((stat) => (
              <div
                key={stat.label}
                className="flex items-center justify-between border-b border-[var(--border)] py-4"
              >
                <span className="text-xs uppercase tracking-[0.16em] text-[var(--muted-soft)]">{stat.label}</span>
                <span className="text-sm font-medium text-[var(--ink)]">{stat.value}</span>
              </div>
            ))}
          </FadeIn>
        </div>

        <div className="space-y-6 md:pt-14">
          {profile.bio.map((paragraph, index) => (
            <FadeIn key={paragraph.slice(0, 24)} delay={index * 0.08}>
              <p className="text-base leading-8 text-[var(--muted)] md:text-lg md:leading-9">{paragraph}</p>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
