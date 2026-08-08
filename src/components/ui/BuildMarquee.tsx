"use client";

import { Archivo_Black } from "next/font/google";
import { MarqueeTrack } from "@/components/ui/MarqueeTrack";

const tickerFont = Archivo_Black({
  subsets: ["latin"],
  weight: "400",
});

const PHRASE = "Let’s build cool shit!!!";
const REPEATS = 4;

function PhraseGroup({ hidden = false }: { hidden?: boolean }) {
  return (
    <div className="flex items-center" aria-hidden={hidden || undefined}>
      {Array.from({ length: REPEATS }).map((_, index) => (
        <span
          key={index}
          className="flex shrink-0 items-baseline pr-[0.22em] text-[clamp(7rem,22vw,18rem)] font-normal uppercase leading-none tracking-[-0.03em] text-[var(--accent)]"
        >
          <span className="whitespace-nowrap">{PHRASE}</span>
          <span aria-hidden className="mx-[0.14em] text-[0.42em] text-[var(--accent)]/45">
            —
          </span>
        </span>
      ))}
    </div>
  );
}

export function BuildMarquee() {
  return (
    <div
      className={`${tickerFont.className} relative overflow-hidden py-10 md:py-16`}
      aria-label={PHRASE}
    >
      <MarqueeTrack speed="fast" duration={36} className="items-center">
        <PhraseGroup />
        <PhraseGroup hidden />
      </MarqueeTrack>
    </div>
  );
}
