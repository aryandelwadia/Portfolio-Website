import Spline from "@splinetool/react-spline/next";
import { HeroCopy } from "@/sections/hero/HeroCopy";

const SCENE = "https://prod.spline.design/HKL1GajsBa1ewT8p/scene.splinecode";

export function HeroSection() {
  return (
    <section
      id="home"
      className="relative min-h-[calc(100svh-5rem)] w-full scroll-mt-28 overflow-hidden"
    >
      <div className="absolute inset-0 z-0 overflow-hidden bg-black" aria-hidden>
        <Spline scene={SCENE} style={{ width: "100%", height: "100%" }} />
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 right-0 z-[1] h-[clamp(3rem,7vw,4.5rem)] w-[clamp(14rem,32vw,26rem)] bg-black sm:h-[clamp(3.25rem,7.5vw,5rem)] sm:w-[clamp(16rem,34vw,30rem)] md:h-[4.75rem] md:w-[min(38vw,34rem)]"
      />
      <HeroCopy />
    </section>
  );
}
