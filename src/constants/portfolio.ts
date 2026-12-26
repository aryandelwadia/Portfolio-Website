import type {
  AboutPhase,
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
    "Full-stack developer crafting reliable web apps with React, Node, TypeScript, and strong DSA fundamentals.",
  intro:
    "I ship end-to-end web apps with React, Next.js, Node, and TypeScript — pairing strong DSA fundamentals with clean UI and APIs that hold up in production.",
  bio: [
    "I am a curious software developer who enjoys turning ideas into reliable, usable applications. My work sits around full-stack development, clean interfaces, and the discipline of learning by building — shipping small, then refining until the product feels intentional.",
    "Coding gives me a place where logic and creativity meet. I like breaking down complex problems, shaping them into simple flows, and improving the result until it feels fast, useful, and clear for the people who actually use it.",
    "I sharpen fundamentals through DSA and apply them in real projects — from API design and data models to responsive UI, careful iteration, and the quiet details that keep systems maintainable as they grow.",
    "I care about readable code, thoughtful interfaces, and practical architecture. Whether I am wiring a feature end to end or polishing a flow, I aim for work that stays easy to extend and honest about what it does.",
    "Right now I am focused on growing as a developer, building stronger full-stack projects, and connecting with teams where I can contribute, learn, and keep raising the quality of my work.",
  ],
};

/** Stacked phase cards under About — industry delivery practice. */
export const aboutPhases: AboutPhase[] = [
  {
    title: "Discovery & Scope",
    body: "I start with clear requirements, constraints, and success metrics — aligning on user flows, edge cases, and technical risk before a single line of production code ships.",
  },
  {
    title: "Architecture & Data",
    body: "I design modular frontends and backend boundaries, define API contracts and data models early, and keep auth, validation, and error handling as first-class parts of the system.",
  },
  {
    title: "Build & Verify",
    body: "I implement in thin vertical slices with TypeScript, React/Next.js, and Node — covering critical paths with testing, reviews, and performance checks so releases stay predictable.",
  },
  {
    title: "Ship & Iterate",
    body: "I treat deployment as part of the product: observability, feedback loops, and incremental improvements so features stay reliable after launch, not just on demo day.",
  },
];

export const socials: Social[] = [
  {
    label: "GitHub",
    href: "https://github.com/aryandelwadia",
    image: "https://cdn.simpleicons.org/github/ffffff",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/aryandelwadia/",
    image: "https://cdn.simpleicons.org/linkedin/0A66C2",
  },
  {
    label: "LeetCode",
    href: "https://leetcode.com/u/aryandelwadia/",
    image: "https://cdn.simpleicons.org/leetcode/FFA116",
  },
];

/** One car of the train each. The names are only read aloud by screen readers; everyone else sees the logos. */
export const skillGroups: SkillGroup[] = [
  {
    title: "Languages",
    description:
      "Strong foundations across C/C++, Java, Python, and modern JavaScript/TypeScript for building reliable software.",
    logos: [
      { name: "C", icon: "/images/skills/c.svg" },
      { name: "C++", icon: "/images/skills/cplusplus.svg" },
      { name: "Java", icon: "/images/skills/java.svg" },
      { name: "Python", icon: "/images/skills/python.svg" },
      { name: "JavaScript", icon: "/images/skills/javascript.svg" },
      { name: "TypeScript", icon: "/images/skills/typescript.svg" },
    ],
  },
  {
    title: "Frontend",
    description:
      "Interfaces that feel fast and clear — React, Next.js, and thoughtful motion with Tailwind-driven layouts.",
    logos: [
      { name: "React.js", icon: "/images/skills/react.svg" },
      { name: "Next.js", icon: "/images/skills/nextjs.svg" },
      { name: "Tailwind CSS", icon: "/images/skills/tailwindcss.svg" },
      { name: "Bootstrap", icon: "/images/skills/bootstrap.svg" },
      { name: "Framer Motion", icon: "/images/skills/framermotion.svg" },
    ],
  },
  {
    title: "Backend",
    description:
      "APIs, data models, and services with Node, Express, MongoDB, and SQL that keep products shipping.",
    logos: [
      { name: "Node.js", icon: "/images/skills/nodejs.svg" },
      { name: "Express.js", icon: "/images/skills/express.svg" },
      { name: "MongoDB", icon: "/images/skills/mongodb.svg" },
      { name: "SQL", icon: "/images/skills/mysql.svg" },
    ],
  },
  {
    title: "Core",
    description:
      "Problem-solving depth through DSA, practical ML exposure, and clean collaboration with Git/GitHub.",
    logos: [
      { name: "Data structures and algorithms", icon: "/images/skills/dsa.svg" },
      { name: "Machine learning", icon: "/images/skills/ml.svg" },
      { name: "Git", icon: "/images/skills/git.svg" },
      { name: "GitHub", icon: "/images/skills/github.svg" },
    ],
  },
];

export const projects: Project[] = [
  {
    title: "FreshEats",
    type: "E-commerce system",
    image: "/images/projects/FreshEats.png",
    summary:
      "A grocery shopping platform focused on browsing products, cart flow, secure ordering, responsive layouts, and inventory-aware shopping experiences.",
    points: ["Multi-role marketplace", "Cart and order sync", "Seller + admin dashboards"],
    overview:
      "FreshEats is a full MERN marketplace for farm-fresh produce. It connects customers, sellers, and platform admins in one product — from browsing inventory and managing carts to placing orders and operating the store from role-specific dashboards.",
    challenge:
      "Most grocery demos only cover a single buyer flow. The hard part was designing a marketplace where sellers own inventory, customers keep a durable cart across sessions, and admins can oversee users, sellers, and global orders without leaking privileges between roles.",
    approach:
      "I modeled three authenticated roles with separate JWT secrets and HTTP-only cookies, built REST APIs for users, sellers, items, carts, and admin operations, and paired that with a React + Vite storefront that keeps shopping, seller tools, and admin controls on protected routes.",
    features: [
      {
        title: "Customer shopping flow",
        detail:
          "Browse produce, manage cart quantities, save addresses, and place orders with a responsive storefront built for everyday use.",
      },
      {
        title: "Seller store operations",
        detail:
          "Sellers manage store profiles, create and update inventory (upload or URL images), and track only the orders that include their products.",
      },
      {
        title: "Admin control plane",
        detail:
          "A dedicated admin surface for managing users, sellers, inventory, and platform-wide order visibility with a polished glassmorphism dashboard.",
      },
      {
        title: "Durable cart + order sync",
        detail:
          "Cart state lives in MongoDB so shoppers do not lose items across sessions. Orders pull live data, and user deletes cascade cleanly into cart records.",
      },
      {
        title: "Secure multi-role auth",
        detail:
          "Distinct JWT cookies for customers, sellers, and admins reduce privilege escalation risk while bcrypt protects stored credentials.",
      },
      {
        title: "Documented REST backend",
        detail:
          "Route-level API docs cover endpoints, auth requirements, and sample payloads for user, seller, item, cart, and admin flows.",
      },
    ],
    technical: [
      "MERN stack with React + Vite storefront and Express REST API",
      "MongoDB / Mongoose models for users, sellers, items, carts, and orders",
      "JWT auth with role-separated secrets and HTTP-only cookies",
      "Multer image uploads plus remote image URL support",
      "Winston logging, Axios client requests, Framer Motion UI polish",
      "Protected React Router routes for seller and admin areas",
    ],
    outcomes: [
      "Shipped a complete three-role marketplace instead of a single-user storefront",
      "Kept cart and order data synchronized with the database across sessions",
      "Separated seller and admin privileges with dedicated auth paths",
      "Left the API documented enough for another developer to extend the system",
    ],
    stack: ["MongoDB", "Express", "React", "Node.js", "JWT", "Tailwind CSS", "Framer Motion", "Multer"],
  },
  {
    title: "MediSync",
    type: "Hospital management system",
    image: "/images/projects/MediSync.png",
    summary:
      "A healthcare operations platform for organizing patient records, appointments, prescriptions, and staff workflows across admin, doctor, and patient roles.",
    points: ["Role-based portals", "Appointments + prescriptions", "Secure patient workflows"],
    overview:
      "MediSync is a hospital management system that gives admins, doctors, and patients their own authenticated views. It centralizes signup/login, appointment scheduling, prescription records, and staff/patient coordination behind a shared Express + MongoDB API.",
    challenge:
      "Hospital tooling fails when every role dumps into the same screen. The goal was a clear operational loop: patients request care, doctors manage visits and prescriptions, and admins oversee the people and data that keep the system trustworthy.",
    approach:
      "I split the product into React portals for Admin, Doctor, and Patient, backed by Express routes for signup, login, admin, doctor, and patient actions. MongoDB models capture users, doctors, appointments, and prescriptions with bcrypt-hashed credentials and JWT-protected access.",
    features: [
      {
        title: "Patient portal",
        detail:
          "Patients can register, authenticate, and work with their care requests from a dedicated interface instead of a shared generic dashboard.",
      },
      {
        title: "Doctor workflows",
        detail:
          "Doctors carry specialty and license data, manage appointment status (scheduled, completed, cancelled), and issue prescriptions with dosage and frequency.",
      },
      {
        title: "Admin oversight",
        detail:
          "Admins coordinate the broader system through dedicated routes and views for managing hospital-side users and operational data.",
      },
      {
        title: "Appointment lifecycle",
        detail:
          "Appointments link patient and doctor records with date, time, reason, and status tracking so visits stay structured end to end.",
      },
      {
        title: "Prescription records",
        detail:
          "Prescriptions store medication, dosage, and frequency against patient and doctor relationships for a clear care history.",
      },
      {
        title: "Auth-first API design",
        detail:
          "Signup and login endpoints feed role-aware access across admin, doctor, and patient route groups with JWT and bcrypt.",
      },
    ],
    technical: [
      "React frontend with React Router portals for Admin, Doctor, and Patient",
      "Express API with modular routes for signup, login, admin, doctor, and patient",
      "MongoDB models for users, doctors, appointments, and prescriptions",
      "Bcrypt password hashing and JWT-based session access",
      "Tailwind-assisted UI with Lucide icons for operational clarity",
      "CORS-enabled backend ready for separated frontend/backend development",
    ],
    outcomes: [
      "Delivered a multi-role hospital workflow instead of a single CRUD demo",
      "Modeled real care entities: appointments, prescriptions, doctor credentials",
      "Kept frontend portals aligned with backend route ownership",
      "Built a foundation that can grow into billing, inventory, or richer records later",
    ],
    stack: ["MongoDB", "Express", "React", "Node.js", "JWT", "Bcrypt", "Tailwind CSS", "React Router"],
  },
];

export const experience: Experience[] = [
  {
    id: "outfindr",
    role: "Full Stack Developer",
    company: "Outfindr Social LLP",
    period: "Jan 2026 — Present",
    detail:
      "Building and shipping full-stack features for OutFindr, a product that helps people find crews for treks, sports, and weekend plans across India — from the interface through the APIs that keep those flows working.",
    points: [
      "Own feature slices end to end: UI, API contracts, and the data that ties discovery, crews, and RSVP-style flows together.",
      "Ship on a live consumer product used across Indian cities, where reliability and clear interfaces matter as much as speed.",
      "Work in a small engineering team iterating quickly — interfaces, backend, and the systems that connect them.",
    ],
  },
];

/** Brand logos via Simple Icons CDN — colors tuned for dark surfaces. */
export const techStack = [
  { name: "React", icon: "https://cdn.simpleicons.org/react/61DAFB", href: "https://react.dev" },
  { name: "Next.js", icon: "https://cdn.simpleicons.org/nextdotjs/ffffff", href: "https://nextjs.org" },
  { name: "TypeScript", icon: "https://cdn.simpleicons.org/typescript/3178C6", href: "https://www.typescriptlang.org" },
  { name: "JavaScript", icon: "https://cdn.simpleicons.org/javascript/F7DF1E", href: "https://developer.mozilla.org/en-US/docs/Web/JavaScript" },
  { name: "Python", icon: "https://cdn.simpleicons.org/python/3776AB", href: "https://www.python.org" },
  { name: "Java", icon: "https://cdn.simpleicons.org/openjdk/ED8B00", href: "https://www.java.com" },
  { name: "C++", icon: "https://cdn.simpleicons.org/cplusplus/00599C", href: "https://isocpp.org" },
  { name: "Node.js", icon: "https://cdn.simpleicons.org/nodedotjs/339933", href: "https://nodejs.org" },
  { name: "Express", icon: "https://cdn.simpleicons.org/express/ffffff", href: "https://expressjs.com" },
  { name: "MongoDB", icon: "https://cdn.simpleicons.org/mongodb/47A248", href: "https://www.mongodb.com" },
  { name: "PostgreSQL", icon: "https://cdn.simpleicons.org/postgresql/4169E1", href: "https://www.postgresql.org" },
  { name: "SQL", icon: "https://cdn.simpleicons.org/mysql/4479A1", href: "https://www.mysql.com" },
  { name: "Tailwind", icon: "https://cdn.simpleicons.org/tailwindcss/06B6D4", href: "https://tailwindcss.com" },
  { name: "shadcn/ui", icon: "https://cdn.simpleicons.org/shadcnui/ffffff", href: "https://ui.shadcn.com" },
  { name: "Framer Motion", icon: "https://cdn.simpleicons.org/framer/0055FF", href: "https://www.framer.com/motion" },
  { name: "Vite", icon: "https://cdn.simpleicons.org/vite/646CFF", href: "https://vite.dev" },
  { name: "Docker", icon: "https://cdn.simpleicons.org/docker/2496ED", href: "https://www.docker.com" },
  { name: "Git", icon: "https://cdn.simpleicons.org/git/F05032", href: "https://git-scm.com" },
  { name: "GitHub", icon: "https://cdn.simpleicons.org/github/ffffff", href: "https://github.com" },
  { name: "VS Code", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vscode/vscode-original.svg", href: "https://code.visualstudio.com" },
  { name: "Postman", icon: "https://cdn.simpleicons.org/postman/FF6C37", href: "https://www.postman.com" },
  { name: "Figma", icon: "https://cdn.simpleicons.org/figma/F24E1E", href: "https://www.figma.com" },
] as const;

export const navLinks = [
  { href: "#home", title: "Home" },
  { href: "#about", title: "About" },
  { href: "#projects", title: "Projects" },
  { href: "#skills", title: "Skills" },
  { href: "#experience", title: "Experience" },
  { href: "#contact", title: "Contact" },
] as const;

/** Server-only origin for canonical, OG, sitemap, robots, and JSON-LD. Not exposed to the browser. */
function resolveSiteUrl() {
  const fromEnv = process.env.SITE_URL?.trim().replace(/\/$/, "");
  if (fromEnv) return fromEnv;
  return "https://aryandelwadia.dev";
}

export const siteConfig = {
  name: "Aryan Delawadia",
  title: "Aryan Delawadia | Full-Stack Developer",
  description:
    "Aryan Delawadia is a full-stack developer building production web apps with React, Next.js, Node, and TypeScript. View projects, experience, and get in touch.",
  url: resolveSiteUrl(),
  brand: "Aryan.dev",
  tagline: "MERN / Next.js / TypeScript / DSA",
  ogImage: "/opengraph-image",
  email: "aryandelwadia@gmail.com",
};
