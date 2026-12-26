"use client";

import Image from "next/image";
import { useRef } from "react";
import { profile } from "@/constants/portfolio";
import { ScrollBrightenText } from "@/components/animations/ScrollBrightenText";
import { AboutScene } from "@/components/three/AboutScene";
import { AboutPhases } from "@/sections/about/AboutPhases";

/**
 * About: intro over Earth, then the four phases beside a satellite that builds itself.
 */
export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const phasesRef = useRef<HTMLDivElement>(null);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative scroll-mt-28 overflow-x-clip bg-black md:motion-safe:bg-transparent md:motion-safe:bg-[linear-gradient(to_bottom,transparent_100vh,#000_100vh)] pb-6 md:motion-safe:pb-0"
    >
      <div className="relative">
        <AboutScene sectionRef={sectionRef} phasesRef={phasesRef} />

        <div className="relative z-10 flex min-h-[100svh] flex-col justify-center px-4 py-24 sm:px-6 sm:py-28 md:px-10 lg:px-14 lg:py-32">
          <div className="relative z-10 mx-auto w-full max-w-[90rem]">
            <div className="space-y-8 sm:space-y-10 md:space-y-12">
              <h2 className="font-display text-[clamp(1.75rem,4.5vw,2.75rem)] font-semibold leading-none tracking-[-0.04em] text-[var(--ink)]">
                About
              </h2>

              <ScrollBrightenText
                text={profile.intro}
                highlight="end-to-end web apps"
                className="w-full max-w-none text-[clamp(2.4rem,5.8vw,4.75rem)] font-display font-semibold leading-[1.1] tracking-[-0.035em]"
              />
            </div>
          </div>
          <Image
            src="/models/earth/still-2.webp"
            alt="Earth at dusk, with city lights on the night side"
            width={1440}
            height={480}
            sizes="(max-width: 767px) 200vw, 100vw"
            className="-mx-4 mt-10 h-52 w-[calc(100%+2rem)] max-w-none object-cover object-top sm:-mx-6 sm:w-[calc(100%+3rem)] md:mx-0 md:h-auto md:w-full md:motion-safe:hidden"
          />
        </div>

        <AboutPhases phasesRef={phasesRef} />
        {/* Room for the dive towards Earth, which the Projects stage then covers. */}
        <div aria-hidden className="hidden md:motion-safe:block md:motion-safe:h-[110vh]" />
      </div>
    </section>
  );
}
