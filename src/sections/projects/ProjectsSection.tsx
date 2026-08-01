"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowUpRight, Code2 } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FadeIn } from "@/components/animations/FadeIn";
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
          <div ref={imageWrapRef} className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel)]">
            <div ref={imageRef} className="relative aspect-[16/11] will-change-transform">
              <Image
                src={project.image}
                alt={`${project.title} preview`}
                fill
                className="object-cover object-top"
                sizes="(min-width: 768px) 45vw, 100vw"
              />
            </div>
            <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-[var(--ink)] backdrop-blur">
              {String(index + 1).padStart(2, "0")}
            </span>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent)]">{project.type}</p>
            <h3 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[var(--ink)] md:text-4xl">
              {project.title}
            </h3>
            <p className="mt-4 max-w-md text-sm leading-7 text-[var(--muted)] md:text-base">{project.summary}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {project.stack.map((item) => (
                <Badge key={item}>{item}</Badge>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-4 py-2.5 text-sm font-medium !text-white transition hover:bg-[var(--accent)]"
                data-cursor="GitHub"
              >
                <Code2 size={16} />
                Source
                <ArrowUpRight size={16} />
              </Link>
              <ModalTrigger asChild>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-white px-4 py-2.5 text-sm font-medium text-[var(--ink)] transition hover:border-[var(--ink)]/25"
                  data-cursor="Open"
                >
                  Case study
                </button>
              </ModalTrigger>
            </div>
          </div>
        </article>

        <ModalContent title={project.title}>
          <div className="relative mb-6 aspect-[16/9] overflow-hidden rounded-2xl border border-[var(--border)]">
            <Image src={project.image} alt="" fill className="object-cover object-top" sizes="90vw" />
          </div>
          <p className="text-sm uppercase tracking-[0.18em] text-[var(--accent)]">{project.type}</p>
          <p className="mt-4 text-base leading-7 text-[var(--muted)]">{project.summary}</p>
          <ul className="mt-6 grid gap-3 md:grid-cols-3">
            {project.points.map((point) => (
              <li key={point} className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-4 text-sm text-[var(--ink)]">
                {point}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-2">
            {project.stack.map((item) => (
              <Badge key={item}>{item}</Badge>
            ))}
          </div>
          <div className="mt-8">
            <Link
              href={project.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-5 py-3 text-sm font-medium !text-white"
            >
              View on GitHub
              <ArrowUpRight size={16} />
            </Link>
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
        <div className="mt-4">
          {projects.map((project, index) => (
            <ProjectRow key={project.title} project={project} index={index} />
          ))}
        </div>
        <div className="editorial-rule" />
      </div>
    </section>
  );
}
