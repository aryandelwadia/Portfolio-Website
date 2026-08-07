"use client";

import { ChevronDown, Mail } from "lucide-react";
import { motion } from "motion/react";
import { MagneticButton } from "@/components/common/MagneticButton";
import { DecryptedText } from "@/components/animations/DecryptedText";
import { TextReveal } from "@/components/animations/TextReveal";
import { profile, siteConfig } from "@/constants/portfolio";
import { usePortfolioReady } from "@/hooks/usePortfolioReady";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const DECRYPT_SPEED_MS = 95;
const SCRAMBLE_SPEED_MS = 16;

export function HeroSection() {
  const reduced = useReducedMotion();
  const ready = usePortfolioReady();
  const [firstName, ...rest] = profile.name.split(" ");
  const lastName = rest.join(" ");
  const play = reduced || ready;
  const lastNameDelay = firstName.length * DECRYPT_SPEED_MS + 80;

  return (
    <section
      id="home"
      className="relative mx-auto flex min-h-[calc(100svh-5rem)] max-w-6xl scroll-mt-28 flex-col justify-center px-6 py-10 md:py-14"
    >
      <div className="relative z-10 w-full max-w-2xl">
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
          <DecryptedText
            text={firstName}
            as="span"
            speed={DECRYPT_SPEED_MS}
            scrambleSpeed={SCRAMBLE_SPEED_MS}
            className="block whitespace-nowrap"
          />
          <DecryptedText
            text={lastName}
            as="span"
            speed={DECRYPT_SPEED_MS}
            scrambleSpeed={SCRAMBLE_SPEED_MS}
            delay={lastNameDelay}
            className="mt-1 block whitespace-nowrap text-[var(--accent)] md:mt-2"
          />
        </h1>

        <TextReveal
          text={profile.headline}
          split="words"
          trigger="mount"
          className="mt-6 max-w-xl text-lg leading-relaxed text-[var(--muted)] md:text-xl"
          delay={(firstName.length + lastName.length) * (DECRYPT_SPEED_MS / 1000) + 0.2}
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

      <motion.div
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
        className="pointer-events-none absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1.5 text-[var(--muted-soft)] md:bottom-8"
        aria-hidden
      >
        <span className="text-[10px] font-medium uppercase tracking-[0.28em]">Scroll</span>
        <ChevronDown size={18} strokeWidth={1.75} />
      </motion.div>
    </section>
  );
}
