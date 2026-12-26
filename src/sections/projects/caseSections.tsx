import Image from "next/image";
import type { ReactNode } from "react";
import type { Project } from "@/types/portfolio";

export type CaseSection = { title: string; body: ReactNode };

function Paragraph({ children }: { children: ReactNode }) {
  return <p className="max-w-[60ch] text-base leading-relaxed text-white/80">{children}</p>;
}

function Features({ items }: { items: Project["features"] }) {
  return (
    <ul className="space-y-5">
      {items.map((item) => (
        <li key={item.title}>
          <p className="font-medium text-white">{item.title}</p>
          <p className="mt-1 max-w-[60ch] text-[0.9375rem] leading-relaxed text-white/75">{item.detail}</p>
        </li>
      ))}
    </ul>
  );
}

function Lines({ items }: { items: string[] }) {
  return (
    <ul className="divide-y divide-white/12">
      {items.map((item) => (
        <li key={item} className="py-3 text-[0.9375rem] leading-relaxed text-white/80 first:pt-0 last:pb-0">
          {item}
        </li>
      ))}
    </ul>
  );
}

/** A case study in reading order. The city has one camera view for each of these. */
export function caseSections(project: Project): CaseSection[] {
  const half = Math.ceil(project.features.length / 2);
  return [
    {
      title: "Overview",
      body: (
        <>
          <Image
            src={project.image}
            alt={`${project.title} running in a browser`}
            width={1919}
            height={1029}
            sizes="(max-width: 767px) 92vw, 460px"
            className="mb-5 aspect-[2/1] w-full md:max-lg:motion-safe:aspect-[7/2] rounded-lg object-cover object-top"
          />
          <Paragraph>{project.overview}</Paragraph>
        </>
      ),
    },
    { title: "The challenge", body: <Paragraph>{project.challenge}</Paragraph> },
    { title: "The approach", body: <Paragraph>{project.approach}</Paragraph> },
    { title: "What shipped", body: <Features items={project.features.slice(0, half)} /> },
    { title: "Under the surface", body: <Features items={project.features.slice(half)} /> },
    { title: "Technical work", body: <Lines items={project.technical} /> },
    {
      title: "Outcomes",
      body: (
        <>
          <Lines items={project.outcomes} />
          <p className="mt-5 border-t border-white/12 pt-5 text-sm leading-relaxed text-white/65">
            Built with {project.stack.join(", ")}
          </p>
        </>
      ),
    },
  ];
}
