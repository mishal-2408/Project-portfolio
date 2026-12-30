import { cache } from "react";
import type {
  AchievementItem,
  CertificationItem,
  EducationItem,
  ExperienceItem,
  HackathonItem,
  ProfileData,
  ProjectItem,
  PublicResumeResponse,
  PublicSettingsData,
  SkillCategory,
} from "@/types/portfolio";

const INTERNAL_API_URL = (
  process.env.INTERNAL_API_URL ?? "http://127.0.0.1:4000"
).replace(/\/$/, "");

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; message: string };

const fetchPublic = cache(async <T>(path: string): Promise<ApiResult<T>> => {
  try {
    const response = await fetch(`${INTERNAL_API_URL}${path}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      let message = "Unable to load portfolio data right now.";
      try {
        const errJson = (await response.json()) as { error?: { message?: string } };
        if (errJson.error?.message) message = errJson.error.message;
      } catch {
        // Keep generic fallback message.
      }
      return { ok: false, status: response.status, message };
    }

    const payload = (await response.json()) as { data: T };
    return { ok: true, data: payload.data };
  } catch {
    return {
      ok: false,
      status: 503,
      message:
        "Cannot reach the Express API. Confirm the backend (port 4000) and local MongoDB are running.",
    };
  }
});

export const getPublicProfile = () => fetchPublic<ProfileData>("/api/public/profile");
export const getPublicSettings = () =>
  fetchPublic<PublicSettingsData>("/api/public/settings");
export const getPublicSkills = () => fetchPublic<SkillCategory[]>("/api/public/skills");
export const getPublicProjects = () => fetchPublic<ProjectItem[]>("/api/public/projects");
export const getPublicProjectBySlug = (slug: string) =>
  fetchPublic<ProjectItem>(`/api/public/projects/${encodeURIComponent(slug)}`);
export const getPublicExperience = () =>
  fetchPublic<ExperienceItem[]>("/api/public/experience");
export const getPublicEducation = () =>
  fetchPublic<EducationItem[]>("/api/public/education");
export const getPublicHackathons = () =>
  fetchPublic<HackathonItem[]>("/api/public/hackathons");
export const getPublicAchievements = () =>
  fetchPublic<AchievementItem[]>("/api/public/achievements");
export const getPublicCertifications = () =>
  fetchPublic<CertificationItem[]>("/api/public/certifications");
export const getPublicResume = () =>
  fetchPublic<PublicResumeResponse>("/api/public/resume");
