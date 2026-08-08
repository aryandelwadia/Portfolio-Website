import { HeroSection } from "@/sections/hero/HeroSection";
import { AboutSection } from "@/sections/about/AboutSection";
import { ProjectsSection } from "@/sections/projects/ProjectsSection";
import { SkillsSection } from "@/sections/skills/SkillsSection";
import { ExperienceSection } from "@/sections/experience/ExperienceSection";
import { ContactSection } from "@/sections/contact/ContactSection";
import { FooterSection } from "@/sections/footer/FooterSection";
import { BuildMarquee } from "@/components/ui/BuildMarquee";
import { ThemeBand } from "@/components/layout/ThemeBand";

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
