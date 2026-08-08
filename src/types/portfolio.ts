export type Social = {
  label: string;
  href: string;
  image: string;
};

export type SkillGroup = {
  title: string;
  description: string;
  skills: string[];
};

export type ProjectFeature = {
  title: string;
  detail: string;
};

export type Project = {
  title: string;
  type: string;
  image: string;
  href: string;
  demo?: string;
  summary: string;
  /** Short bullets shown on the project card */
  points: string[];
  /** Longer case-study copy used in the modal */
  overview: string;
  challenge: string;
  approach: string;
  features: ProjectFeature[];
  technical: string[];
  outcomes: string[];
  stack: string[];
};

export type Experience = {
  id: string;
  role: string;
  company: string;
  period: string;
  detail: string;
  points: string[];
};

export type CockpitStat = {
  label: string;
  value: string;
};

export type AboutPhase = {
  title: string;
  body: string;
};

export type Profile = {
  name: string;
  role: string;
  location: string;
  headline: string;
  intro: string;
  bio: string[];
};
