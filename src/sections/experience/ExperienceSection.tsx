"use client";

import { motion } from "motion/react";
import { Database, MonitorSmartphone, Workflow } from "lucide-react";
import { FadeIn } from "@/components/animations/FadeIn";
import { SectionHeading } from "@/components/common/SectionHeading";
import { experience, profile } from "@/constants/portfolio";
import { useReducedMotion } from "@/hooks/useReducedMotion";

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
  const reduced = useReducedMotion();

  return (
    <section id="experience" className="mx-auto max-w-6xl scroll-mt-28 px-6 py-20 md:py-28">
      <SectionHeading
        eyebrow="Experience"
        title="Track record & operating notes."
        description="Roles, habits, and the engineering principles that shape how I ship."
      />

      <motion.div
        aria-hidden
        initial={reduced ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="mt-10 h-px origin-left bg-[var(--border)]"
      />

      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {principles.map((item, index) => (
          <div key={item.title} data-parallax={index % 2 === 0 ? "slow" : "drift"}>
            <FadeIn delay={index * 0.08} y={32}>
              <motion.figure
                initial={reduced ? false : { clipPath: "inset(8% 8% 8% 8% round 1rem)" }}
                whileInView={{ clipPath: "inset(0% 0% 0% 0% round 1rem)" }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.85, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
                className="paper-card h-full rounded-2xl p-6"
                data-cursor={item.title}
              >
                <item.icon className="text-[var(--accent)]" size={22} />
                <blockquote className="mt-5 text-sm leading-relaxed text-[var(--muted)]">{item.body}</blockquote>
                <figcaption className="mt-6 border-t border-[var(--border)] pt-5">
                  <p className="text-sm font-semibold text-[var(--ink)]">{item.title}</p>
                  <p className="mt-1 text-xs uppercase tracking-wide text-[var(--muted-soft)]">{profile.role}</p>
                </figcaption>
              </motion.figure>
            </FadeIn>
          </div>
        ))}
      </div>

      <div className="relative mt-14 space-y-0 before:absolute before:left-[7px] before:top-2 before:h-[calc(100%-1rem)] before:w-px before:bg-[var(--border)] md:before:left-1/2 md:before:-translate-x-1/2">
        {experience.map((item, index) => (
          <FadeIn key={`${item.role}-${item.period}`} delay={index * 0.1} y={36}>
            <div
              className={`relative grid gap-6 py-6 md:grid-cols-2 md:gap-12 ${
                index % 2 ? "" : "md:[&>div:first-child]:order-2 md:[&>div:first-child]:text-right"
              }`}
            >
              <motion.div
                initial={reduced ? false : { opacity: 0, x: index % 2 ? 28 : -28 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="paper-card rounded-2xl p-6 text-left" data-cursor={item.company}>
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--accent)]">{item.period}</p>
                  <h3 className="mt-3 font-display text-xl font-semibold tracking-tight text-[var(--ink)]">
                    {item.role}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--muted)]">{item.company}</p>
                  <p className="mt-4 text-sm leading-6 text-[var(--muted)]">{item.detail}</p>
                </div>
              </motion.div>
              <motion.div
                aria-hidden
                initial={reduced ? false : { scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ type: "spring", stiffness: 320, damping: 22, delay: 0.1 }}
                className="pointer-events-none absolute left-[3px] top-10 size-2.5 rounded-full bg-[var(--accent)] md:left-1/2 md:-translate-x-1/2"
              />
              <div className="hidden md:block" />
            </div>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}
