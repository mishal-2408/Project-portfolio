import { z } from "zod";

export const slugParamSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Slug is required")
    .max(100, "Slug is too long")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must contain only lowercase letters, numbers, and hyphens"),
});

export function parseSlugParam(rawSlug: unknown): { ok: true; slug: string } | { ok: false; message: string } {
  const result = slugParamSchema.safeParse({ slug: rawSlug });
  if (!result.success) {
    return {
      ok: false,
      message: result.error.issues[0]?.message ?? "Invalid project slug.",
    };
  }
  return { ok: true, slug: result.data.slug };
}
