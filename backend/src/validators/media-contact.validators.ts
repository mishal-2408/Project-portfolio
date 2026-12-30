import { z } from "zod";
import { MEDIA_CATEGORIES, MEDIA_VISIBILITIES } from "../models/common.js";

export const contactMessageSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(120, "Name is too long."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(160, "Email address is too long."),
  subject: z
    .string()
    .trim()
    .min(3, "Please enter a short subject (at least 3 characters).")
    .max(160, "Subject is too long."),
  message: z
    .string()
    .trim()
    .min(15, "Please enter a message of at least 15 characters.")
    .max(4000, "Message must be 4,000 characters or fewer."),
  // Honeypot anti-spam field; hidden in UI, should always remain empty for human visitors.
  website: z.string().max(200).optional(),
});

export const messageUpdateSchema = z.object({
  isRead: z.boolean(),
});

export const ATTACH_TARGETS = [
  "profile-photo",
  "project-thumbnail",
  "project-screenshot",
  "hackathon-gallery",
  "achievement-media",
  "certification-media",
  "resume-pdf",
] as const;

export type AttachTarget = (typeof ATTACH_TARGETS)[number];

export const mediaUploadMetaSchema = z.object({
  category: z.enum(MEDIA_CATEGORIES),
  altText: z.string().trim().max(240).optional().default(""),
  caption: z.string().trim().max(300).optional().default(""),
  visibility: z.enum(MEDIA_VISIBILITIES).optional().default("private"),
  targetType: z.enum(ATTACH_TARGETS).optional(),
  targetId: z
    .string()
    .trim()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid target record identifier")
    .optional(),
});

export const mediaUpdateSchema = z.object({
  altText: z.string().trim().max(240).optional(),
  caption: z.string().trim().max(300).optional(),
  visibility: z.enum(MEDIA_VISIBILITIES).optional(),
});

export const mediaAttachSchema = z.object({
  targetType: z.enum(ATTACH_TARGETS),
  targetId: z
    .string()
    .trim()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid target record identifier")
    .optional(),
});
