import Image from "next/image";
import type { RefObject } from "react";
import { aboutPhases } from "@/constants/portfolio";

const STILLS = [
  "A cloud of dots forming the rough shape of a satellite",
  "The satellite as a blue wireframe with its parts moved apart",
  "The finished satellite with gold foil and solar wings",
  "The satellite in orbit above Earth",
];

/**
 * The four working phases. On desktop each one holds beside the 3D satellite while
 * that phase of the build plays behind it, one scroll at a time. Phones and reduced motion get stills instead.
 */
export function AboutPhases({ phasesRef }: { phasesRef: RefObject<HTMLDivElement | null> }) {
  return (
    <div ref={phasesRef} className="relative z-10 px-4 sm:px-6 md:px-10 lg:px-14">
      {aboutPhases.map((phase, index) => (
        <article key={phase.title} data-flight-stop className="mx-auto max-w-[90rem] py-14 md:motion-safe:h-[140vh] md:motion-safe:py-0">
          <div className="flex flex-col md:motion-safe:sticky md:motion-safe:top-0 md:motion-safe:h-screen md:motion-safe:pt-32 lg:motion-safe:justify-center lg:motion-safe:pt-0">
            <div className="max-w-xl lg:max-w-[min(34rem,38vw)]">
              <p className="text-sm font-medium text-white/65">
                Phase {index + 1} of {aboutPhases.length}
              </p>
              <h3 className="mt-4 font-display text-[clamp(2.25rem,4.6vw,4.25rem)] font-semibold leading-[1] tracking-[-0.035em] text-balance text-white">
                {phase.title}
              </h3>
              <p className="mt-6 max-w-[46ch] text-base leading-relaxed text-white/75 md:text-lg md:leading-8">
                {phase.body}
              </p>
            </div>
            <Image
              src={`/models/satellite/still-${index + 1}.webp`}
              alt={STILLS[index]}
              width={840}
              height={560}
              sizes="(max-width: 767px) 100vw, 840px"
              className="mt-8 h-auto w-full max-w-[52rem] md:motion-safe:hidden"
            />
          </div>
        </article>
      ))}
    </div>
  );
}
