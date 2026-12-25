import dynamic from "next/dynamic";
import { profile } from "@/constants/portfolio";
import { HeroSection } from "@/sections/hero/HeroSection";
import { ThemeBand } from "@/components/layout/ThemeBand";

const AboutSection = dynamic(() =>
  import("@/sections/about/AboutSection").then((m) => m.AboutSection),
);
const ProjectsSection = dynamic(() =>
  import("@/sections/projects/ProjectsSection").then((m) => m.ProjectsSection),
);
const SkillsSection = dynamic(() =>
  import("@/sections/skills/SkillsSection").then((m) => m.SkillsSection),
);
const ExperienceSection = dynamic(() =>
  import("@/sections/experience/ExperienceSection").then((m) => m.ExperienceSection),
);
const ContactSection = dynamic(() =>
  import("@/sections/contact/ContactSection").then((m) => m.ContactSection),
);
const FooterSection = dynamic(() =>
  import("@/sections/footer/FooterSection").then((m) => m.FooterSection),
);
const BuildMarquee = dynamic(() =>
  import("@/components/ui/BuildMarquee").then((m) => m.BuildMarquee),
);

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
      <ThemeBand theme="dark" className="md:motion-safe:-mt-[160vh] md:motion-safe:bg-transparent">
        <ProjectsSection />
      </ThemeBand>

      <ThemeBand theme="light">
        <SkillsSection />
      </ThemeBand>

      <ThemeBand theme="dark">
        <ExperienceSection />
      </ThemeBand>

      <ThemeBand theme="dark" animate={false}>
        <BuildMarquee />
      </ThemeBand>

      <ThemeBand theme="dark">
        <ContactSection />
      </ThemeBand>

      <ThemeBand theme="dark" animate={false}>
        <FooterSection />
      </ThemeBand>
    </div>
  );
}
