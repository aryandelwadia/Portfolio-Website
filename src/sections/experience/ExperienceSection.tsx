"use client";

import { Database, MonitorSmartphone, Workflow } from "lucide-react";
import { FadeIn } from "@/components/animations/FadeIn";
import { SectionHeading } from "@/components/common/SectionHeading";
import { experience, profile } from "@/constants/portfolio";

const principles = [
  {
    icon: Workflow,
    title: "Iterative delivery",
    body: "I shape work through feedback loops: build the first useful version, test the weak spots, and keep tightening the result.",
  },
  {
    icon: MonitorSmartphone,
    title: "Interface clarity",
    body: "I care about layouts that scan quickly, flows that feel obvious, and details that make products easier to use.",
  },
  {
    icon: Database,
    title: "Full-stack context",
    body: "I connect UI decisions to data models, API behavior, and the practical constraints behind the screen.",
  },
];

export function ExperienceSection() {
  return (
    <section id="experience" className="mx-auto max-w-6xl scroll-mt-28 px-6 py-20 md:py-28">
      <SectionHeading
        eyebrow="Experience"
        title="Track record & operating notes."
        description="Roles, habits, and the engineering principles that shape how I ship."
      />

      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {principles.map((item, index) => (
          <FadeIn key={item.title} delay={index * 0.06}>
            <figure className="paper-card h-full rounded-2xl p-6">
              <item.icon className="text-[var(--accent)]" size={22} />
              <blockquote className="mt-5 text-sm leading-relaxed text-[var(--muted)]">{item.body}</blockquote>
              <figcaption className="mt-6 border-t border-[var(--border)] pt-5">
                <p className="text-sm font-semibold text-[var(--ink)]">{item.title}</p>
                <p className="mt-1 text-xs uppercase tracking-wide text-[var(--muted-soft)]">{profile.role}</p>
              </figcaption>
            </figure>
          </FadeIn>
        ))}
      </div>

      <div className="relative mt-14 space-y-0 before:absolute before:left-[7px] before:top-2 before:h-[calc(100%-1rem)] before:w-px before:bg-[var(--border)] md:before:left-1/2 md:before:-translate-x-1/2">
        {experience.map((item, index) => (
          <FadeIn key={`${item.role}-${item.period}`} delay={index * 0.08}>
            <div
              className={`relative grid gap-6 py-6 md:grid-cols-2 md:gap-12 ${
                index % 2 ? "" : "md:[&>div:first-child]:order-2 md:[&>div:first-child]:text-right"
              }`}
            >
              <div>
                <div className="paper-card rounded-2xl p-6 text-left">
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--accent)]">{item.period}</p>
                  <h3 className="mt-3 font-display text-xl font-semibold tracking-tight text-[var(--ink)]">
                    {item.role}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--muted)]">{item.company}</p>
                  <p className="mt-4 text-sm leading-6 text-[var(--muted)]">{item.detail}</p>
                </div>
              </div>
              <div className="pointer-events-none absolute left-[3px] top-10 size-2.5 rounded-full bg-[var(--accent)] md:left-1/2 md:-translate-x-1/2" />
              <div className="hidden md:block" />
            </div>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}
