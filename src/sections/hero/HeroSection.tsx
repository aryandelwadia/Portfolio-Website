import { HeroCopy } from "@/sections/hero/HeroCopy";
import { HeroSpline } from "@/sections/hero/HeroSpline";

export function HeroSection() {
  return (
    <section
      id="home"
      className="relative min-h-[calc(100svh-5rem)] w-full scroll-mt-28 overflow-hidden"
    >
      <HeroSpline />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 right-0 z-[1] h-[clamp(3rem,7vw,4.5rem)] w-[clamp(14rem,32vw,26rem)] bg-black sm:h-[clamp(3.25rem,7.5vw,5rem)] sm:w-[clamp(16rem,34vw,30rem)] md:h-[4.75rem] md:w-[min(38vw,34rem)]"
      />
      <HeroCopy />
    </section>
  );
}
