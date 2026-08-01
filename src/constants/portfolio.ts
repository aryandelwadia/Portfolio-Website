import type {
  CockpitStat,
  Experience,
  Profile,
  Project,
  SkillGroup,
  Social,
} from "@/types/portfolio";

export const profile: Profile = {
  name: "Aryan Delawadia",
  role: "Software Developer",
  location: "India",
  headline:
    "Full-stack developer with an F1 mindset for speed, precision, and constant iteration.",
  intro:
    "I build practical web applications, sharpen problem solving through DSA, and approach software with the same attention to detail that makes Formula 1 engineering exciting.",
  bio: [
    "I am a curious software developer who enjoys turning ideas into reliable, usable applications. My work sits around full-stack development, clean interfaces, and the discipline of learning by building.",
    "Coding gives me a place where logic and creativity meet. I like breaking down complex problems, shaping them into simple flows, and improving the result until it feels fast, useful, and clear.",
    "Formula 1 is a big part of how I think about engineering. The sport's focus on precision, feedback, teamwork, performance, and continuous improvement pushes me to treat every project like an iteration that can get sharper.",
    "Right now I am focused on growing as a developer, building stronger full-stack projects, and connecting with teams where I can contribute, learn, and keep raising the quality of my work.",
  ],
};

export const socials: Social[] = [
  {
    label: "GitHub",
    href: "https://github.com/aryandelwadia",
    image: "/images/socials/github.png",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/aryandelwadia/",
    image: "/images/socials/linkedin.png",
  },
  {
    label: "LeetCode",
    href: "https://leetcode.com/u/aryandelwadia/",
    image: "/images/socials/leetcode.png",
  },
  {
    label: "GeeksforGeeks",
    href: "https://www.geeksforgeeks.org/user/aryan18923/",
    image: "/images/socials/gfg.png",
  },
  {
    label: "Code360",
    href: "https://www.naukri.com/code360/profile/aryandelwadia",
    image: "/images/socials/cn.jpeg",
  },
];

export const skillGroups: SkillGroup[] = [
  {
    title: "Languages",
    skills: ["C/C++", "Java", "Python", "JavaScript", "TypeScript"],
  },
  {
    title: "Frontend",
    skills: ["React.js", "Next.js", "Tailwind CSS", "Bootstrap", "Framer Motion"],
  },
  {
    title: "Backend",
    skills: ["Node.js", "Express.js", "MongoDB", "SQL"],
  },
  {
    title: "Core",
    skills: ["DSA", "ML", "Git/GitHub"],
  },
];

export const projects: Project[] = [
  {
    title: "FreshEats",
    type: "E-commerce system",
    image: "/images/projects/FreshEats.png",
    href: "https://github.com/aryandelwadia/FreshEats",
    summary:
      "A grocery shopping platform concept focused on browsing products, cart flow, secure ordering, responsive layouts, and inventory-aware shopping experiences.",
    points: ["Product browsing", "Cart and checkout flow", "Responsive shopping UI"],
    stack: ["Full-stack", "E-commerce", "Responsive UI"],
  },
  {
    title: "MediSync",
    type: "Hospital management system",
    image: "/images/projects/MediSync.png",
    href: "https://github.com/aryandelwadia/MediSync",
    summary:
      "A healthcare operations platform concept for organizing patient records, appointments, billing, inventory, and staff workflows in one system.",
    points: ["Patient records", "Appointments and billing", "Centralized operations"],
    stack: ["Full-stack", "Healthcare", "Dashboard UX"],
  },
];

export const experience: Experience[] = [
  {
    role: "MERN Stack Developer Intern",
    company: "CodeVale Technologies",
    period: "May - June 2025",
    detail:
      "Worked as an intern focused on MERN stack development and practical web application workflows.",
  },
  {
    role: "Freelancer",
    company: "Open to internships and developer roles",
    period: "Till Date",
    detail:
      "Continuing to build projects, improve problem-solving depth, and look for opportunities to contribute.",
  },
];

export const cockpitStats: CockpitStat[] = [
  { label: "Primary stack", value: "MERN + Next" },
  { label: "Featured builds", value: "2 projects" },
  { label: "Operating mode", value: "Learn / Build / Iterate" },
];

export const techCloud = [
  "React",
  "Next.js",
  "TypeScript",
  "Node.js",
  "Express",
  "MongoDB",
  "SQL",
  "Tailwind",
] as const;

export const navLinks = [
  { href: "#home", title: "Home" },
  { href: "#about", title: "About" },
  { href: "#projects", title: "Projects" },
  { href: "#skills", title: "Skills" },
  { href: "#experience", title: "Experience" },
  { href: "#contact", title: "Contact" },
] as const;

export const siteConfig = {
  name: "Aryan Delawadia",
  title: "Aryan Delawadia | Software Developer",
  description:
    "Cinematic portfolio of Aryan Delawadia — full-stack developer building practical web applications with precision, clarity, and an F1-inspired engineering mindset.",
  url: "https://aryandelwadia.dev",
  brand: "Aryan.dev",
  tagline: "MERN / Next.js / DSA / F1-inspired engineering",
  ogImage: "/images/projects/FreshEats.png",
};
