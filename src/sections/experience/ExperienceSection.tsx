"use client";

import { TextReveal } from "@/components/animations/TextReveal";
import { experience } from "@/constants/portfolio";
import { ClaudeCodeTerminal } from "./ClaudeCodeTerminal";

export function ExperienceSection() {
  return (
    <section
      id="experience"
      className="mx-auto flex min-h-[100vh] max-w-6xl scroll-mt-28 flex-col justify-center px-6 py-20 md:py-28"
    >
      <div data-parallax="slow">
        <TextReveal
          text="Experience"
          as="h2"
          split="chars"
          delay={0}
          className="font-display text-5xl font-semibold leading-[1.05] tracking-tight text-[var(--ink)] md:text-7xl"
        />
      </div>

      <ul className="sr-only">
        {experience.map((item) => (
          <li key={item.id}>
            {item.role} at {item.company}, {item.period}. {item.detail} {item.points.join(" ")}
          </li>
        ))}
      </ul>

      <div className="mt-12 w-full md:mt-16">
        <ClaudeCodeTerminal />
      </div>
    </section>
  );
}
