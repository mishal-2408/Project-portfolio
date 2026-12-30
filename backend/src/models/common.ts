export const PUBLICATION_STATUSES = ["draft", "published"] as const;
export type PublicationStatus = (typeof PUBLICATION_STATUSES)[number];

export const SITE_THEMES = ["midnight", "emerald-teal", "violet-rose"] as const;
export type SiteTheme = (typeof SITE_THEMES)[number];

export const MEDIA_VISIBILITIES = ["private", "public"] as const;
export type MediaVisibility = (typeof MEDIA_VISIBILITIES)[number];

export const MEDIA_CATEGORIES = [
  "profile",
  "project",
  "hackathon",
  "achievement",
  "certification",
  "resume",
] as const;
export type MediaCategory = (typeof MEDIA_CATEGORIES)[number];

export const SKILL_FALLBACK_ICONS = [
  "code",
  "database",
  "sparkles",
  "layers",
  "wrench",
  "cpu",
  "globe",
] as const;
export type SkillFallbackIcon = (typeof SKILL_FALLBACK_ICONS)[number];
