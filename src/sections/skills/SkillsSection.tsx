"use client";

import { useState } from "react";
import { MagneticShell } from "@/components/common/MagneticButton";
import { Badge } from "@/components/ui/badge";
import { skillGroups, techCloud } from "@/constants/portfolio";
import { cn } from "@/lib/cn";

/**
 * Skills content for the pinned 100vh black stage.
 * Each `data-pin-item` enters one-by-one while the panel is sticky.
 */
export function SkillsSection() {
  const [active, setActive] = useState(skillGroups[0]?.title ?? "Languages");
  const activeGroup = skillGroups.find((group) => group.title === active) ?? skillGroups[0];

  return (
    <section id="skills" className="scroll-mt-28 py-16 md:py-20">
      <div className="mx-auto flex w-full max-w-6xl flex-col justify-center px-6">
        <div data-pin-item>
          <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-[var(--muted-soft)]">
            <span className="accent-dot" />
            Skills
          </div>
          <h2 className="mt-4 max-w-3xl font-display text-3xl font-semibold leading-[1.05] tracking-tight text-[var(--ink)] md:text-5xl">
            Clear builds,
            <br />
            shipped in focused passes.
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--muted)]">
            Practical web development paired with problem-solving discipline — interfaces, data
            flows, and systems that stay readable.
          </p>
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <div data-pin-item>
            <div className="flex flex-wrap gap-2 lg:flex-col lg:gap-3">
              {skillGroups.map((group) => (
                <MagneticShell key={group.title} className="lg:w-full">
                  <button
                    type="button"
                    onClick={() => setActive(group.title)}
                    className={cn(
                      "rounded-full border px-5 py-3 text-left text-sm font-medium transition-all duration-300 active:scale-[0.98] lg:w-full",
                      active === group.title
                        ? "border-[var(--accent)] bg-[var(--accent)] !text-white"
                        : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--muted)] hover:border-[var(--ink)]/20 hover:text-[var(--ink)]",
                    )}
                    data-cursor={group.title}
                  >
                    <span className="flex items-center justify-between gap-3">
                      {group.title}
                      <span
                        className={cn(
                          "text-xs",
                          active === group.title ? "text-white/70" : "text-[var(--muted-soft)]",
                        )}
                      >
                        {group.skills.length}
                      </span>
                    </span>
                  </button>
                </MagneticShell>
              ))}
            </div>
          </div>

          <div data-pin-item>
            <div className="paper-card rounded-[1.75rem] p-7 md:p-10">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--muted-soft)]">
                {activeGroup.title} stack
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {activeGroup.skills.map((skill) => (
                  <Badge
                    key={skill}
                    className="px-4 py-2 text-sm text-[var(--ink)]"
                    data-cursor={skill}
                  >
                    {skill}
                  </Badge>
                ))}
              </div>
              <div className="mt-10 border-t border-[var(--border)] pt-6">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--muted-soft)]">
                  Daily tools
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {techCloud.map((tool) => (
                    <span
                      key={tool}
                      data-cursor={tool}
                      className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--muted)] transition hover:border-[var(--ink)]/20 hover:text-[var(--ink)]"
                    >
                      {tool}
                    </span>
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
