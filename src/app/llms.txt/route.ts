import { experience, projects, siteConfig, socials } from "@/constants/portfolio";

export const dynamic = "force-static";

function githubSocial() {
  return socials.find((s) => s.label === "GitHub")?.href ?? "https://github.com/aryandelwadia";
}

function linkedInSocial() {
  return socials.find((s) => s.label === "LinkedIn")?.href ?? "";
}

function leetCodeSocial() {
  return socials.find((s) => s.label === "LeetCode")?.href ?? "";
}

export function GET() {
  const base = siteConfig.url;
  const outfindr = experience.find((item) => item.id === "outfindr");
  const codevale = experience.find((item) => item.id === "codevale");

  const projectBlocks = projects
    .map((project) => {
      return [
        `### ${project.title}`,
        project.overview,
        "",
        `- Stack: ${project.stack.join(", ")}`,
        `- Source: ${project.href}`,
      ].join("\n");
    })
    .join("\n\n");

  const body = `# ${siteConfig.name}

> Personal portfolio of ${siteConfig.name}, a full-stack software developer based in India. He builds production web apps with React, Next.js, Node.js, TypeScript, and MongoDB, with strong data-structures and algorithms fundamentals.

- Site: ${base}
- Email: ${siteConfig.email}
- GitHub: ${githubSocial()}
- LinkedIn: ${linkedInSocial()}
- LeetCode: ${leetCodeSocial()}

## Pages

- [Home](${base}): Single-page portfolio covering about, projects, skills, experience, and contact.
- [About](${base}/#about): Delivery practice across discovery, architecture, build, and iteration.
- [Projects](${base}/#projects): Featured work including FreshEats (MERN grocery marketplace) and MediSync (hospital management system).
- [Skills](${base}/#skills): Languages, frontend, backend, and core engineering skills.
- [Experience](${base}/#experience): ${outfindr ? `${outfindr.company} (${outfindr.role}, ${outfindr.period})` : "Current role"} and ${codevale ? `${codevale.company} (${codevale.role}, ${codevale.period})` : "prior internship"}.
- [Contact](${base}/#contact): Open to developer roles and collaboration.

## Featured projects

${projectBlocks}
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
