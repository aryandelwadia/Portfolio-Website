export type Social = {
  label: string;
  href: string;
  image: string;
};

export type SkillGroup = {
  title: string;
  skills: string[];
};

export type Project = {
  title: string;
  type: string;
  image: string;
  href: string;
  demo?: string;
  summary: string;
  points: string[];
  stack: string[];
};

export type Experience = {
  role: string;
  company: string;
  period: string;
  detail: string;
};

export type CockpitStat = {
  label: string;
  value: string;
};

export type Profile = {
  name: string;
  role: string;
  location: string;
  headline: string;
  intro: string;
  bio: string[];
};
