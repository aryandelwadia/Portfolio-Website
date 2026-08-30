"use client";

import Image from "next/image";
import { Archivo_Black } from "next/font/google";
import { motion } from "motion/react";
import { usePortfolioReady } from "@/hooks/usePortfolioReady";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const heroFont = Archivo_Black({
  subsets: ["latin"],
  weight: "400",
});

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const LINES = [
  {
    left: "Craf",
    right: "ting",
    src: "/images/hero/line-1.jpg",
    width: "w-[0.9em] md:w-[1.15em]",
    priority: true,
  },
  {
    left: "Code",
    right: "into",
    src: "/images/hero/line-2.jpg",
    width: "w-[1.7em] md:w-[2.25em]",
    priority: false,
  },
  {
    left: "Experi",
    right: "ences",
    src: "/images/hero/line-3.jpg",
    width: "w-[1.2em] md:w-[1.55em]",
    priority: false,
  },
] as const;

export function HeroCopy() {
  const reduced = useReducedMotion();
  const ready = usePortfolioReady();
  const play = reduced || ready;

  return (
    <div className="relative z-10 mx-auto flex min-h-[calc(100svh-5rem)] w-full max-w-[1400px] flex-col justify-end px-5 pb-3 pt-16 md:px-8 md:pb-4 lg:px-10">
      <div className="w-full">
        <motion.p
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={play ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          transition={{ duration: reduced ? 0 : 1.25, ease: EASE }}
          className="mb-3 ml-auto w-fit text-right text-[10px] font-medium uppercase tracking-[0.22em] text-white md:mb-4 md:text-[11px]"
        >
          Aryan Delawadia
        </motion.p>

        <h1
          className={`${heroFont.className} w-full uppercase leading-[0.84] tracking-[-0.045em] text-white text-[clamp(2.15rem,10.8vw,8.5rem)]`}
        >
          <span className="sr-only">
            Aryan Delawadia, full-stack software developer. Crafting code into experiences.
          </span>
          <span aria-hidden>
            {LINES.map((line, index) => (
              <span key={line.left} className="block overflow-hidden">
                <motion.span
                  className="flex w-full items-center will-change-transform"
                  initial={reduced ? false : { y: "110%" }}
                  animate={play ? { y: "0%" } : { y: "110%" }}
                  transition={{
                    duration: reduced ? 0 : 1.85,
                    delay: reduced ? 0 : 0.28 + index * 0.38,
                    ease: EASE,
                  }}
                >
                  <span className="shrink-0">{line.left}</span>
                  <span
                    className={`relative mx-[0.07em] h-[0.72em] shrink-0 overflow-hidden ${line.width}`}
                  >
                    <Image
                      src={line.src}
                      alt=""
                      fill
                      priority={line.priority}
                      className="object-cover"
                      sizes="20vw"
                    />
                  </span>
                  <span className="shrink-0">{line.right}</span>
                </motion.span>
              </span>
            ))}
          </span>
        </h1>
      </div>
    </div>
  );
}
