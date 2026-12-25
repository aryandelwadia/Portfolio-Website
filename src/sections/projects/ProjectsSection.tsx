import { KeywordMarquee } from "@/components/ui/KeywordMarquee";
import { TechMarquee } from "@/components/ui/TechMarquee";
import { ProjectCity } from "@/sections/projects/ProjectCity";

/**
 * Projects: a night city where each project is a building, with its case study told in front of it.
 */
export function ProjectsSection() {
  return (
    <section aria-label="Projects" className="relative overflow-x-clip">
      <ProjectCity />

      <div className="relative space-y-8 bg-black pt-12 pb-10 sm:space-y-10 sm:pt-16 sm:pb-12 lg:pb-14">
        <TechMarquee />
        <KeywordMarquee />
      </div>
    </section>
  );
}
