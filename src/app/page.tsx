import { HeroSection } from "@/sections/hero/HeroSection";
import { AboutSection } from "@/sections/about/AboutSection";
import { ProjectsSection } from "@/sections/projects/ProjectsSection";
import { SkillsSection } from "@/sections/skills/SkillsSection";
import { ExperienceSection } from "@/sections/experience/ExperienceSection";
import { ContactSection } from "@/sections/contact/ContactSection";
import { FooterSection } from "@/sections/footer/FooterSection";
import { ThemeBand } from "@/components/layout/ThemeBand";

export default function Home() {
  return (
    <div className="relative">
      <ThemeBand theme="light" animate={false}>
        <HeroSection />
      </ThemeBand>

      {/* 100vh black sticks → items reveal one-by-one → then whole stage scrolls away */}
      <ThemeBand theme="dark" pin>
        <AboutSection />
      </ThemeBand>

      <ThemeBand theme="light">
        <ProjectsSection />
      </ThemeBand>

      <ThemeBand theme="dark" pin>
        <SkillsSection />
      </ThemeBand>

      <ThemeBand theme="light">
        <ExperienceSection />
      </ThemeBand>

      <ThemeBand theme="dark" pin>
        <ContactSection />
      </ThemeBand>

      <ThemeBand theme="light" animate={false}>
        <FooterSection />
      </ThemeBand>
    </div>
  );
}
