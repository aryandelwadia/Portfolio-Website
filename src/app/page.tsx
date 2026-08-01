import { HeroSection } from "@/sections/hero/HeroSection";
import { MarqueeSection } from "@/sections/hero/MarqueeSection";
import { AboutSection } from "@/sections/about/AboutSection";
import { ProjectsSection } from "@/sections/projects/ProjectsSection";
import { SkillsSection } from "@/sections/skills/SkillsSection";
import { ExperienceSection } from "@/sections/experience/ExperienceSection";
import { ContactSection } from "@/sections/contact/ContactSection";
import { FooterSection } from "@/sections/footer/FooterSection";

export default function Home() {
  return (
    <div className="relative">
      <HeroSection />
      <MarqueeSection />
      <ProjectsSection />
      <AboutSection />
      <SkillsSection />
      <ExperienceSection />
      <ContactSection />
      <FooterSection />
    </div>
  );
}
