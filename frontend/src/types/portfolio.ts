export const SITE_THEMES = ["midnight", "emerald-teal", "violet-rose"] as const;
export type SiteTheme = (typeof SITE_THEMES)[number];

export interface PublicSettingsData {
  siteTitle: string;
  siteDescription: string;
  theme: SiteTheme;
  socialLinks: SocialLink[];
}

export interface PublicMediaView {
  id: string;
  url: string;
  mimeType: string;
  alt: string;
  caption: string;
}

export interface SocialLink {
  id: string;
  label: string;
  href: string;
  icon: "github" | "linkedin";
  handle: string;
}

export interface ProfileData {
  name: string;
  headline: string;
  tagline: string;
  location: string;
  email: string;
  bio: string;
  socials: SocialLink[];
  hasUploadedPhoto: boolean;
  photo: PublicMediaView | null;
}

export interface SkillItem {
  id?: string;
  name: string;
  iconSlug?: string;
  fallbackIcon?: "code" | "database" | "sparkles" | "layers" | "wrench" | "cpu" | "globe";
  labelNote?: string;
}

export interface SkillCategory {
  id: string;
  title: string;
  description: string;
  items: SkillItem[];
}

export interface ProjectArchitectureNode {
  layer: string;
  label: string;
  detail: string;
}

export interface ProjectItem {
  slug: string;
  title: string;
  subtitle: string;
  eventContext?: string;
  summary: string;
  problem: string;
  solution: string;
  features: string[];
  contribution: string;
  status: string;
  statusTone: "sky" | "amber" | "muted";
  disclaimer?: string;
  liveUrl?: string;
  repoUrl?: string;
  techStack: SkillItem[];
  architecture: ProjectArchitectureNode[];
  thumbnail: PublicMediaView | null;
  screenshots: PublicMediaView[];
  hasUploadedMedia: boolean;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  duration: string;
  highlights: string[];
}

export interface EducationItem {
  id: string;
  institution: string;
  program: string;
  location: string;
  period: string;
  score?: string;
  note?: string;
}

export interface HackathonMediaItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
}

export interface HackathonItem {
  id: string;
  event: string;
  date: string;
  organizer: string;
  result: string;
  scaleNote: string;
  relatedProjectSlug?: string;
  relatedProjectTitle?: string;
  description: string;
  gallery: HackathonMediaItem[];
}

export interface AchievementItem {
  id: string;
  title: string;
  date: string;
  distinction: string;
  organization: string;
  context: string;
  verificationType: "award-entry" | "project-association";
  media: PublicMediaView[];
  hasUploadedMedia: boolean;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialId?: string;
  verificationUrl?: string;
  issuerLogoSlug?: string;
  media: PublicMediaView | null;
  hasUploadedMedia: boolean;
}

export interface PublicResumeResponse {
  available: boolean;
  resume: {
    label: string;
    url: string;
    mimeType: string;
    updatedNote: string;
  } | null;
}
