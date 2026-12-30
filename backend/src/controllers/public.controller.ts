import type { RequestHandler } from "express";
import {
  getPublicAchievements,
  getPublicCertifications,
  getPublicEducation,
  getPublicExperience,
  getPublicHackathons,
  getPublicProfile,
  getPublicProjectBySlug,
  getPublicProjects,
  getPublicResume,
  getPublicSettings,
  getPublicSkills,
} from "../services/public.service.js";
import { parseSlugParam } from "../validators/public.validators.js";

export const handleGetProfile: RequestHandler = async (_req, res, next) => {
  try {
    const data = await getPublicProfile();
    if (!data) {
      res.status(404).json({
        error: { code: "NOT_FOUND", message: "Profile is not published." },
      });
      return;
    }
    res.json({ data });
  } catch (error) {
    next(error);
  }
};

export const handleGetSettings: RequestHandler = async (_req, res, next) => {
  try {
    const data = await getPublicSettings();
    if (!data) {
      res.status(404).json({
        error: { code: "NOT_FOUND", message: "Public settings are not published." },
      });
      return;
    }
    res.json({ data });
  } catch (error) {
    next(error);
  }
};

export const handleGetSkills: RequestHandler = async (_req, res, next) => {
  try {
    const data = await getPublicSkills();
    res.json({ data });
  } catch (error) {
    next(error);
  }
};

export const handleGetProjects: RequestHandler = async (_req, res, next) => {
  try {
    const data = await getPublicProjects();
    res.json({ data });
  } catch (error) {
    next(error);
  }
};

export const handleGetProjectBySlug: RequestHandler = async (req, res, next) => {
  try {
    const parsed = parseSlugParam(req.params.slug);
    if (!parsed.ok) {
      res.status(400).json({
        error: { code: "VALIDATION_ERROR", message: parsed.message },
      });
      return;
    }

    const data = await getPublicProjectBySlug(parsed.slug);
    if (!data) {
      res.status(404).json({
        error: { code: "NOT_FOUND", message: "Project not found." },
      });
      return;
    }

    res.json({ data });
  } catch (error) {
    next(error);
  }
};

export const handleGetExperience: RequestHandler = async (_req, res, next) => {
  try {
    const data = await getPublicExperience();
    res.json({ data });
  } catch (error) {
    next(error);
  }
};

export const handleGetEducation: RequestHandler = async (_req, res, next) => {
  try {
    const data = await getPublicEducation();
    res.json({ data });
  } catch (error) {
    next(error);
  }
};

export const handleGetHackathons: RequestHandler = async (_req, res, next) => {
  try {
    const data = await getPublicHackathons();
    res.json({ data });
  } catch (error) {
    next(error);
  }
};

export const handleGetAchievements: RequestHandler = async (_req, res, next) => {
  try {
    const data = await getPublicAchievements();
    res.json({ data });
  } catch (error) {
    next(error);
  }
};

export const handleGetCertifications: RequestHandler = async (_req, res, next) => {
  try {
    const data = await getPublicCertifications();
    res.json({ data });
  } catch (error) {
    next(error);
  }
};

export const handleGetResume: RequestHandler = async (_req, res, next) => {
  try {
    const data = await getPublicResume();
    res.json({ data });
  } catch (error) {
    next(error);
  }
};
