import crypto from "node:crypto";
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import type { AppEnv } from "../config/env.js";
import {
  handleGetAchievements,
  handleGetCertifications,
  handleGetEducation,
  handleGetExperience,
  handleGetHackathons,
  handleGetProfile,
  handleGetProjectBySlug,
  handleGetProjects,
  handleGetResume,
  handleGetSettings,
  handleGetSkills,
} from "../controllers/public.controller.js";
import { requireDatabase } from "../middleware/requireDatabase.js";
import { MessageModel } from "../models/index.js";
import { contactMessageSchema } from "../validators/media-contact.validators.js";

export function createPublicRouter(config: AppEnv): Router {
  const router = Router();

  const contactLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      error: {
        code: "RATE_LIMITED",
        message: "Too many messages submitted. Please wait a few minutes before trying again.",
      },
    },
  });

  router.use(requireDatabase);

  router.get("/profile", handleGetProfile);
  router.get("/settings", handleGetSettings);
  router.get("/skills", handleGetSkills);
  router.get("/projects", handleGetProjects);
  router.get("/projects/:slug", handleGetProjectBySlug);
  router.get("/experience", handleGetExperience);
  router.get("/education", handleGetEducation);
  router.get("/hackathons", handleGetHackathons);
  router.get("/achievements", handleGetAchievements);
  router.get("/certifications", handleGetCertifications);
  router.get("/resume", handleGetResume);

  router.post("/contact", contactLimiter, async (req, res, next) => {
    try {
      const parsed = contactMessageSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message ?? "Please review the form fields.",
          },
        });
        return;
      }

      // Honeypot spam trap: return generic accepted response without persisting bot submissions.
      if (parsed.data.website && parsed.data.website.trim().length > 0) {
        res.status(201).json({
          data: { received: true },
        });
        return;
      }

      const salt = config.SESSION_SECRET ?? "mishal-portfolio-contact-salt";
      const ipHash = crypto
        .createHash("sha256")
        .update(`${salt}:${req.ip ?? "unknown"}`, "utf8")
        .digest("hex");

      const created = await MessageModel.create({
        name: parsed.data.name,
        email: parsed.data.email,
        subject: parsed.data.subject,
        message: parsed.data.message,
        isRead: false,
        ipHash,
      });

      res.status(201).json({
        data: {
          received: true,
          id: created._id.toString(),
        },
      });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
