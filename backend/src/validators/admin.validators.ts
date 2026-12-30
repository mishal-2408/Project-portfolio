import { z } from "zod";
import {
  PUBLICATION_STATUSES,
  SITE_THEMES,
  SKILL_FALLBACK_ICONS,
} from "../models/common.js";

const safeHttpUrl = z
  .string()
  .trim()
  .max(300)
  .refine((val) => {
    try {
      const parsed = new URL(val);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  }, "URL must start with https:// or http://");

const optionalUrl = z
  .union([safeHttpUrl, z.literal(""), z.null()])
  .optional()
  .transform((v) =>
    typeof v === "string" && v.trim() !== "" ? v.trim() : undefined,
  );

const optionalText = (max: number) =>
  z
    .union([z.string().trim().max(max), z.null()])
    .optional()
    .transform((v) =>
      typeof v === "string" && v.trim() !== "" ? v.trim() : undefined,
    );

export const slugField = z
  .string()
  .trim()
  .toLowerCase()
  .min(1)
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens only");

export const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid record identifier");

export const loginSchema = z.object({
  username: z.string().trim().min(1, "Username is required").max(80),
  password: z.string().min(1, "Password is required").max(128),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required").max(128),
    newPassword: z
      .string()
      .min(12, "New password must be at least 12 characters")
      .max(128),
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must differ from the current password",
    path: ["newPassword"],
  });

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(1).max(100),
  headline: z.string().trim().min(1).max(160),
  tagline: z.string().trim().min(1).max(220),
  location: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(160),
  bio: z.string().trim().min(10).max(1200),
  status: z.enum(PUBLICATION_STATUSES),
});

export const settingsUpdateSchema = z.object({
  siteTitle: z.string().trim().min(1).max(120),
  siteDescription: z.string().trim().min(1).max(300),
  theme: z.enum(SITE_THEMES).optional(),
  status: z.enum(PUBLICATION_STATUSES),
  socialLinks: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(40),
        label: z.string().trim().min(1).max(60),
        href: safeHttpUrl,
        icon: z.enum(["github", "linkedin"]),
        handle: z.string().trim().min(1).max(120),
        order: z.number().int().min(0).max(100),
        status: z.enum(PUBLICATION_STATUSES),
      }),
    )
    .max(10),
});

export const themeUpdateSchema = z.object({
  theme: z.enum(SITE_THEMES),
});

export const skillSchema = z.object({
  slug: slugField,
  name: z.string().trim().min(1).max(80),
  categoryKey: slugField,
  categoryTitle: z.string().trim().min(1).max(80),
  categoryDescription: z.string().trim().min(1).max(220),
  categoryOrder: z.number().int().min(0).max(100),
  iconSlug: optionalText(60),
  fallbackIcon: z.enum(SKILL_FALLBACK_ICONS).optional(),
  labelNote: optionalText(40),
  order: z.number().int().min(0).max(500),
  status: z.enum(PUBLICATION_STATUSES),
});

export const projectSchema = z.object({
  slug: slugField,
  title: z.string().trim().min(1).max(100),
  subtitle: z.string().trim().min(1).max(180),
  eventContext: optionalText(160),
  summary: z.string().trim().min(1).max(500),
  problem: z.string().trim().min(1).max(1000),
  solution: z.string().trim().min(1).max(1000),
  features: z.array(z.string().trim().min(1).max(240)).max(20),
  contribution: z.string().trim().min(1).max(400),
  projectStatus: z.string().trim().min(1).max(100),
  statusTone: z.enum(["sky", "amber", "muted"]),
  disclaimer: optionalText(300),
  liveUrl: optionalUrl,
  repoUrl: optionalUrl,
  techStack: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(60),
        iconSlug: optionalText(60),
        fallbackIcon: z.enum(SKILL_FALLBACK_ICONS).optional(),
        labelNote: optionalText(40),
      }),
    )
    .max(30),
  architecture: z
    .array(
      z.object({
        layer: z.string().trim().min(1).max(40),
        label: z.string().trim().min(1).max(120),
        detail: z.string().trim().min(1).max(260),
      }),
    )
    .max(8),
  order: z.number().int().min(0).max(500),
  status: z.enum(PUBLICATION_STATUSES),
});

export const experienceSchema = z.object({
  slug: slugField,
  role: z.string().trim().min(1).max(160),
  company: z.string().trim().min(1).max(140),
  location: z.string().trim().min(1).max(120),
  period: z.string().trim().min(1).max(80),
  duration: z.string().trim().min(1).max(60),
  highlights: z.array(z.string().trim().min(1).max(300)).max(15),
  order: z.number().int().min(0).max(500),
  status: z.enum(PUBLICATION_STATUSES),
});

export const educationSchema = z.object({
  slug: slugField,
  institution: z.string().trim().min(1).max(160),
  program: z.string().trim().min(1).max(160),
  location: z.string().trim().min(1).max(120),
  period: z.string().trim().min(1).max(80),
  score: optionalText(80),
  showScore: z.boolean(),
  note: optionalText(240),
  order: z.number().int().min(0).max(500),
  status: z.enum(PUBLICATION_STATUSES),
});

export const hackathonSchema = z.object({
  slug: slugField,
  event: z.string().trim().min(1).max(140),
  date: z.string().trim().min(1).max(60),
  organizer: z.string().trim().min(1).max(140),
  result: z.string().trim().min(1).max(80),
  scaleNote: z.string().trim().min(1).max(120),
  relatedProjectSlug: optionalText(100),
  relatedProjectTitle: optionalText(100),
  description: z.string().trim().min(1).max(600),
  order: z.number().int().min(0).max(500),
  status: z.enum(PUBLICATION_STATUSES),
});

export const achievementSchema = z.object({
  slug: slugField,
  title: z.string().trim().min(1).max(160),
  date: z.string().trim().min(1).max(60),
  distinction: z.string().trim().min(1).max(60),
  organization: z.string().trim().min(1).max(140),
  context: z.string().trim().min(1).max(400),
  verificationType: z.enum(["award-entry", "project-association"]),
  order: z.number().int().min(0).max(500),
  status: z.enum(PUBLICATION_STATUSES),
});

export const certificationSchema = z.object({
  slug: slugField,
  title: z.string().trim().min(1).max(160),
  issuer: z.string().trim().min(1).max(120),
  date: z.string().trim().min(1).max(60),
  credentialId: optionalText(120),
  verificationUrl: optionalUrl,
  issuerLogoSlug: optionalText(60),
  order: z.number().int().min(0).max(500),
  status: z.enum(PUBLICATION_STATUSES),
});

export const resumeUpdateSchema = z.object({
  label: z.string().trim().min(1).max(120),
  isApprovedPublic: z.boolean(),
  updatedNote: z.string().trim().max(240).default(""),
  status: z.enum(PUBLICATION_STATUSES),
});
