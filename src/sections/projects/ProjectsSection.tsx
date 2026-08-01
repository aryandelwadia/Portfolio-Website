"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { Code2 } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FadeIn } from "@/components/animations/FadeIn";
import { MagneticButton, MagneticShell } from "@/components/common/MagneticButton";
import { SectionHeading } from "@/components/common/SectionHeading";
import { Badge } from "@/components/ui/badge";
import { Modal, ModalContent, ModalTrigger } from "@/components/ui/modal";
import { ProjectsAmbient } from "@/components/three/ProjectsAmbient";
import { projects } from "@/constants/portfolio";
import type { Project } from "@/types/portfolio";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";

let registered = false;

function ProjectRow({ project, index }: { project: Project; index: number }) {
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const reverse = index % 2 === 1;

  useEffect(() => {
    if (reduced || !imageWrapRef.current || !imageRef.current) return;
    if (!registered) {
      gsap.registerPlugin(ScrollTrigger);
      registered = true;
    }

    const tween = gsap.fromTo(
      imageRef.current,
      { yPercent: -8 },
      {
        yPercent: 8,
        ease: "none",
        scrollTrigger: {
          trigger: imageWrapRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      },
    );

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [reduced]);

  return (
    <FadeIn delay={index * 0.06}>
      <Modal>
        <article
          className={cn(
            "grid items-center gap-8 border-t border-[var(--border)] py-12 md:grid-cols-2 md:gap-12 md:py-16",
            reverse && "md:[&>div:first-child]:order-2",
          )}
        >
          <motion.div
            ref={imageWrapRef}
            initial={reduced ? false : { clipPath: "inset(12% 12% 12% 12% round 1rem)", opacity: 0.7 }}
            whileInView={{ clipPath: "inset(0% 0% 0% 0% round 1rem)", opacity: 1 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel)]"
          >
            <div ref={imageRef} className="relative aspect-[16/11] will-change-transform">
              <Image
                src={project.image}
                alt={`${project.title} preview`}
                fill
                className="object-cover object-top"
                sizes="(min-width: 768px) 45vw, 100vw"
              />
            </div>
            <span className="absolute left-4 top-4 rounded-full bg-[var(--bg-elevated)]/90 px-3 py-1 text-xs font-medium text-[var(--ink)] backdrop-blur">
              {String(index + 1).padStart(2, "0")}
            </span>
          </motion.div>

          <div data-parallax="drift">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent)]">{project.type}</p>
            <h3 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[var(--ink)] md:text-4xl">
              {project.title}
            </h3>
            <p className="mt-4 max-w-md text-sm leading-7 text-[var(--muted)] md:text-base">{project.summary}</p>

            <ul className="mt-5 space-y-2">
              {project.points.map((point) => (
                <li key={point} className="flex gap-3 text-sm leading-6 text-[var(--ink)]">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--accent)]" aria-hidden />
                  {point}
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap gap-2">
              {project.stack.map((item) => (
                <Badge key={item}>{item}</Badge>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <MagneticButton
                href={project.href}
                label="Source"
                target="_blank"
                rel="noopener noreferrer"
                icon={<Code2 size={16} />}
                cursorLabel="GitHub"
                className="px-4 py-2.5"
              />
              <MagneticShell>
                <ModalTrigger asChild>
                  <button
                    type="button"
                    className="group inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm font-medium text-[var(--ink)] transition-all duration-300 hover:border-[var(--ink)]/30 active:scale-[0.98]"
                    data-cursor="Open"
                  >
                    Case study
                  </button>
                </ModalTrigger>
              </MagneticShell>
            </div>
          </div>
        </article>

        <ModalContent title={project.title}>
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
        </ModalContent>
      </Modal>
    </FadeIn>
  );
}

export function ProjectsSection() {
  return (
    <section id="projects" className="relative scroll-mt-28 overflow-hidden py-20 md:py-28">
      <ProjectsAmbient />
      <div className="relative mx-auto max-w-6xl px-6">
        <SectionHeading
          eyebrow="Selected work"
          title="Featured systems with real application shape."
          description="Two current full-stack concepts, presented as editorial product surfaces."
        />
        <motion.div
          aria-hidden
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10 h-px origin-left bg-[var(--border)]"
        />
        <div>
          {projects.map((project, index) => (
            <ProjectRow key={project.title} project={project} index={index} />
          ))}
        </div>
        <div className="editorial-rule" />
      </div>
    </section>
  );
}
