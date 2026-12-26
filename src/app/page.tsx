import dynamic from "next/dynamic";
import { profile } from "@/constants/portfolio";
import { HeroSection } from "@/sections/hero/HeroSection";
import { ThemeBand } from "@/components/layout/ThemeBand";

const AboutSection = dynamic(() =>
  import("@/sections/about/AboutSection").then((m) => m.AboutSection),
);
const Journey = dynamic(() => import("@/sections/journey/Journey").then((m) => m.Journey));

export default function Home() {
  return (
    <div className="relative">
      <p className="sr-only">
        {profile.name} is a {profile.role} based in {profile.location}. {profile.headline}{" "}
        {profile.intro}
      </p>
      <ThemeBand theme="dark" animate={false}>
        <HeroSection />
      </ThemeBand>

      {/* Overlaps the last screen of the pinned hero, so Earth rises over its stars. */}
      <ThemeBand theme="dark" className="md:motion-safe:-mt-[100vh] md:motion-safe:bg-transparent">
        <AboutSection />
      </ThemeBand>

      {/* Overlaps the end of About, so the dive at Earth runs on into the clouds over the city. */}
      <ThemeBand theme="dark" animate={false} className="md:motion-safe:-mt-[160vh] md:motion-safe:bg-transparent">
        <Journey />
      </ThemeBand>
    </div>
  );
}
