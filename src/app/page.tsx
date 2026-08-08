import dynamic from "next/dynamic";
import { HeroSection } from "@/sections/hero/HeroSection";
import { AboutSection } from "@/sections/about/AboutSection";
import { ThemeBand } from "@/components/layout/ThemeBand";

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
      <ThemeBand theme="dark" animate={false}>
        <HeroSection />
      </ThemeBand>

      <ThemeBand theme="dark">
        <AboutSection />
      </ThemeBand>

      <ThemeBand theme="dark">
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
