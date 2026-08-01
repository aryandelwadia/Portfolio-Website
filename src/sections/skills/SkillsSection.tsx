"use client";

import { useState } from "react";
import { FadeIn } from "@/components/animations/FadeIn";
import { SectionHeading } from "@/components/common/SectionHeading";
import { Badge } from "@/components/ui/badge";
import { skillGroups, techCloud } from "@/constants/portfolio";
import { cn } from "@/lib/cn";

export function SkillsSection() {
  const [active, setActive] = useState(skillGroups[0]?.title ?? "Languages");
  const activeGroup = skillGroups.find((group) => group.title === active) ?? skillGroups[0];

  return (
    <section id="skills" className="mx-auto max-w-6xl scroll-mt-28 px-6 py-20 md:py-28">
      <SectionHeading
        eyebrow="Skills"
        title={
          <>
            Clear builds,
            <br />
            shipped in focused passes.
          </>
        }
        description="Practical web development paired with problem-solving discipline — interfaces, data flows, and systems that stay readable."
      />

      <div className="mt-14 grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <FadeIn className="lg:sticky lg:top-28 lg:self-start">
          <div className="flex flex-wrap gap-2 lg:flex-col lg:gap-3">
            {skillGroups.map((group) => (
              <button
                key={group.title}
                type="button"
                onClick={() => setActive(group.title)}
                className={cn(
                  "rounded-full border px-5 py-3 text-left text-sm font-medium transition duration-300 lg:w-full",
                  active === group.title
                    ? "border-[var(--accent)] bg-[var(--accent)] !text-white"
                    : "border-[var(--border)] bg-white text-[var(--muted)] hover:border-[var(--ink)]/20 hover:text-[var(--ink)]",
                )}
                data-cursor={group.title}
              >
                <span className="flex items-center justify-between gap-3">
                  {group.title}
                  <span className={cn("text-xs", active === group.title ? "text-white/70" : "text-[var(--muted-soft)]")}>
                    {group.skills.length}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </FadeIn>

        <FadeIn delay={0.08}>
          <div className="paper-card rounded-[1.75rem] p-7 md:p-10">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--muted-soft)]">
              {activeGroup.title} stack
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {activeGroup.skills.map((skill) => (
                <Badge key={skill} className="px-4 py-2 text-sm text-[var(--ink)]">
                  {skill}
                </Badge>
              ))}
            </div>
            <div className="mt-10 border-t border-[var(--border)] pt-6">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--muted-soft)]">Daily tools</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {techCloud.map((tool) => (
                  <span
                    key={tool}
                    className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--muted)]"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
