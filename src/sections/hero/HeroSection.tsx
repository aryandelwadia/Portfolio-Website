"use client";

import Link from "next/link";
import { Mail } from "lucide-react";
import { motion } from "motion/react";
import { MagneticButton } from "@/components/common/MagneticButton";
import { TextReveal } from "@/components/animations/TextReveal";
import { profile, siteConfig } from "@/constants/portfolio";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function HeroSection() {
  const reduced = useReducedMotion();

  return (
    <section
      id="home"
      className="relative mx-auto flex min-h-[calc(100svh-5rem)] max-w-6xl scroll-mt-28 flex-col justify-center px-6 pb-20 pt-16 md:pb-28 md:pt-20"
    >
      <motion.p
        initial={reduced ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="mb-8 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.24em] text-[var(--muted-soft)]"
      >
        <span className="accent-dot" />
        {profile.role} · {profile.location}
      </motion.p>

      <h1
        data-parallax="slow"
        className="max-w-5xl font-display text-[clamp(3.2rem,12vw,8.5rem)] font-semibold leading-[0.9] tracking-[-0.04em] text-[var(--ink)]"
      >
        <span className="block overflow-hidden">
          <motion.span
            className="block"
            initial={reduced ? false : { y: "110%" }}
            animate={{ y: "0%" }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          >
            {profile.name.split(" ")[0]}
          </motion.span>
        </span>
        <span className="mt-1 block overflow-hidden md:mt-2">
          <motion.span
            className="block text-[var(--accent)]"
            initial={reduced ? false : { y: "110%" }}
            animate={{ y: "0%" }}
            transition={{ duration: 0.85, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            {profile.name.split(" ").slice(1).join(" ")}
          </motion.span>
        </span>
      </h1>

      <TextReveal
        text={profile.headline}
        className="mt-8 max-w-xl text-lg leading-relaxed text-[var(--muted)] md:text-xl"
        delay={0.25}
      />

      <motion.div
        initial={reduced ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55, duration: 0.6 }}
        className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center"
      >
        <MagneticButton href="#projects" label="View Projects" />
        <Link
          href="#contact"
          className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white px-6 py-3.5 text-sm font-medium text-[var(--ink)] transition hover:border-[var(--ink)]/25"
          data-cursor="Contact"
        >
          Contact Me
          <Mail size={16} />
        </Link>
      </motion.div>

      <p className="mt-8 text-xs uppercase tracking-[0.2em] text-[var(--muted-soft)]">{siteConfig.tagline}</p>

      <div className="pointer-events-none absolute bottom-10 right-6 hidden text-right md:block" aria-hidden>
        <p className="text-[10px] uppercase tracking-[0.28em] text-[var(--muted-soft)]">Scroll</p>
        <div className="ml-auto mt-3 h-16 w-px bg-gradient-to-b from-[var(--ink)]/40 to-transparent" />
      </div>
    </section>
  );
}
