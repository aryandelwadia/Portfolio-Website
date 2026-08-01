"use client";

import { ChevronDown, Mail } from "lucide-react";
import { motion } from "motion/react";
import { MagneticButton } from "@/components/common/MagneticButton";
import { TextReveal } from "@/components/animations/TextReveal";
import { HeroMacbookStage } from "@/components/three/HeroMacbookStage";
import { profile, siteConfig } from "@/constants/portfolio";
import { usePortfolioReady } from "@/hooks/usePortfolioReady";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function HeroSection() {
  const reduced = useReducedMotion();
  const ready = usePortfolioReady();
  const [firstName, ...rest] = profile.name.split(" ");
  const lastName = rest.join(" ");
  const play = reduced || ready;

  return (
    <section
      id="home"
      className="relative mx-auto flex min-h-[calc(100svh-5rem)] max-w-6xl scroll-mt-28 flex-col justify-center px-6 py-10 md:py-14"
    >
      <div className="relative z-10 w-full max-w-2xl md:max-w-[58%] lg:max-w-[55%]">
        <motion.p
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={play ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          transition={{ duration: 0.55 }}
          className="mb-6 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.24em] text-[var(--muted-soft)]"
        >
          <span className="accent-dot" />
          {profile.role} · {profile.location}
        </motion.p>

        <h1
          data-parallax="slow"
          className="font-display text-[clamp(3.2rem,10vw,7.5rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-[var(--ink)] lg:text-[clamp(3rem,7vw,6.75rem)]"
        >
          <TextReveal
            text={firstName}
            as="span"
            split="chars"
            trigger="mount"
            className="block whitespace-nowrap"
          />
          <TextReveal
            text={lastName}
            as="span"
            split="chars"
            trigger="mount"
            delay={firstName.length * 0.05 + 0.12}
            className="mt-1 block whitespace-nowrap text-[var(--accent)] md:mt-2"
          />
        </h1>

        <TextReveal
          text={profile.headline}
          split="words"
          trigger="mount"
          className="mt-6 max-w-xl text-lg leading-relaxed text-[var(--muted)] md:text-xl"
          delay={0.55}
        />

        <motion.div
          initial={reduced ? false : { opacity: 0, y: 16 }}
          animate={play ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ delay: play ? 1.15 : 0, duration: 0.7 }}
          className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
          data-parallax="drift"
        >
          <MagneticButton href="#projects" label="View Projects" />
          <MagneticButton
            href="#contact"
            label="Contact Me"
            variant="ghost"
            showArrow={false}
            icon={<Mail size={16} />}
            cursorLabel="Contact"
          />
        </motion.div>

        <p className="mt-6 text-xs uppercase tracking-[0.2em] text-[var(--muted-soft)]">
          {siteConfig.tagline}
        </p>
      </div>

      <HeroMacbookStage className="absolute right-[-2%] top-1/2 z-0 hidden max-w-none -translate-y-1/2 md:block md:w-[min(42%,460px)] lg:right-[-4%] lg:w-[min(44%,500px)]" />

      <motion.a
        href="#about"
        initial={reduced ? false : { opacity: 0 }}
        animate={
          play
            ? reduced
              ? { opacity: 1 }
              : { opacity: 1, y: [0, 8, 0] }
            : { opacity: 0 }
        }
        transition={
          reduced || !play
            ? { delay: play ? 1.4 : 0, duration: 0.5 }
            : {
                opacity: { delay: 1.4, duration: 0.5 },
                y: { delay: 1.4, duration: 1.6, repeat: Infinity, ease: "easeInOut" },
              }
        }
        className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1.5 text-[var(--muted-soft)] transition-colors hover:text-[var(--ink)] md:bottom-8"
        data-cursor="Scroll"
        aria-label="Scroll to about"
      >
        <span className="text-[10px] font-medium uppercase tracking-[0.28em]">Scroll</span>
        <ChevronDown size={18} strokeWidth={1.75} aria-hidden />
      </motion.a>
    </section>
  );
}
