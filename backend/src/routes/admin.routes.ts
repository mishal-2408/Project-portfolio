import crypto from "node:crypto";
import path from "node:path";
import { Router, type RequestHandler } from "express";
import multer from "multer";
import type { Model } from "mongoose";
import type { ZodType } from "zod";
import type { AppEnv } from "../config/env.js";
import { requireDatabase } from "../middleware/requireDatabase.js";
import {
  AchievementModel,
  CertificationModel,
  EducationModel,
  ExperienceModel,
  HackathonModel,
  MediaModel,
  MessageModel,
  ProfileModel,
  ProjectModel,
  ResumeModel,
  SettingModel,
  SkillModel,
} from "../models/index.js";
import {
  createOriginGuard,
  createRequireAdminAuth,
  createRequireCsrf,
} from "../services/auth/auth.middleware.js";
import { isStrongAdminConfig } from "../services/auth/auth.utils.js";
import {
  attachMediaToTarget,
  detachMediaReferences,
} from "../services/media-attach.service.js";
import type { StorageService } from "../services/storage/storage.service.js";
import {
  detectAllowedFileType,
  isMimeAllowedForCategory,
  maxBytesForMime,
  MAX_PDF_BYTES,
} from "../utils/fileSniffer.js";
import {
  achievementSchema,
  certificationSchema,
  educationSchema,
  experienceSchema,
  hackathonSchema,
  objectIdSchema,
  profileUpdateSchema,
  projectSchema,
  resumeUpdateSchema,
  settingsUpdateSchema,
  skillSchema,
  themeUpdateSchema,
} from "../validators/admin.validators.js";
import {
  mediaAttachSchema,
  mediaUpdateSchema,
  mediaUploadMetaSchema,
  messageUpdateSchema,
} from "../validators/media-contact.validators.js";

function serializeDoc(doc: Record<string, unknown>) {
  const { _id, ...rest } = doc;
  return {
    id: String(_id),
    ...rest,
  };
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  );
}

function createCrudHandlers<T extends Record<string, unknown>>(options: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  model: Model<any>;
  schema: ZodType<T>;
  sort: Record<string, 1 | -1>;
  searchFields: string[];
  originGuard: RequestHandler;
  requireCsrf: RequestHandler;
}): Router {
  const router = Router();
  const { model, schema, sort, searchFields, originGuard, requireCsrf } = options;

  router.get("/", async (req, res, next) => {
    try {
      const filter: Record<string, unknown> = {};
      const status = typeof req.query.status === "string" ? req.query.status : "";
      if (status === "draft" || status === "published") {
        filter.status = status;
      }

      const rawQ = typeof req.query.q === "string" ? req.query.q.trim() : "";
      if (rawQ.length > 0 && rawQ.length <= 80) {
        const escaped = rawQ.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const regex = new RegExp(escaped, "i");
        filter.$or = searchFields.map((field) => ({ [field]: regex }));
      }

      const docs = await model.find(filter).sort(sort).lean();
      res.json({
        data: docs.map((d) => serializeDoc(d as unknown as Record<string, unknown>)),
      });
    } catch (error) {
      next(error);
    }
  });

  router.post("/", originGuard, requireCsrf, async (req, res, next) => {
    try {
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message ?? "Invalid input.",
          },
        });
        return;
      }

      const created = await model.create(parsed.data);
      res.status(201).json({
        data: serializeDoc(created.toObject() as unknown as Record<string, unknown>),
      });
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        res.status(409).json({
          error: {
            code: "DUPLICATE_SLUG",
            message: "A record with this slug already exists.",
          },
        });
        return;
      }
      next(error);
    }
  });

  router.patch("/:id", originGuard, requireCsrf, async (req, res, next) => {
    try {
      const idCheck = objectIdSchema.safeParse(req.params.id);
      if (!idCheck.success) {
        res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: "Invalid record identifier." },
        });
        return;
      }

      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message ?? "Invalid input.",
          },
        });
        return;
      }

      const setFields: Record<string, unknown> = {};
      const unsetFields: Record<string, 1> = {};
      for (const [key, value] of Object.entries(parsed.data)) {
        if (value === undefined) {
          unsetFields[key] = 1;
        } else {
          setFields[key] = value;
        }
      }

      const updateDoc: Record<string, unknown> = { $set: setFields };
      if (Object.keys(unsetFields).length > 0) {
        updateDoc.$unset = unsetFields;
      }

      const updated = await model
        .findByIdAndUpdate(idCheck.data, updateDoc, {
          returnDocument: "after",
          runValidators: true,
        })
        .lean();

      if (!updated) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: "Record not found." },
        });
        return;
      }

      res.json({
        data: serializeDoc(updated as unknown as Record<string, unknown>),
      });
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        res.status(409).json({
          error: {
            code: "DUPLICATE_SLUG",
            message: "Another record already uses this slug.",
          },
        });
        return;
      }
      next(error);
    }
  });

  router.delete("/:id", originGuard, requireCsrf, async (req, res, next) => {
    try {
      const idCheck = objectIdSchema.safeParse(req.params.id);
      if (!idCheck.success) {
        res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: "Invalid record identifier." },
        });
        return;
      }

      const deleted = await model.findByIdAndDelete(idCheck.data).lean();
      if (!deleted) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: "Record not found." },
        });
        return;
      }

      res.json({ data: { deleted: true, id: idCheck.data } });
    } catch (error) {
      next(error);
    }
  });

  return router;
}

export function createAdminRouter(
  config: AppEnv,
  storage: StorageService,
): Router {
  const router = Router();
  const originGuard = createOriginGuard(config);
  const requireAdminAuth = createRequireAdminAuth(config);
  const requireCsrf = createRequireCsrf(config);

  const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: MAX_PDF_BYTES,
      files: 1,
      fields: 10,
    },
  });

  const handleSingleUpload: RequestHandler = (req, res, next) => {
    upload.single("file")(req, res, (err: unknown) => {
      if (!err) {
        next();
        return;
      }
      if (err instanceof multer.MulterError) {
        const message =
          err.code === "LIMIT_FILE_SIZE"
            ? "File exceeds the maximum allowed upload size (10 MB PDF / 5 MB image)."
            : "Invalid multipart upload payload.";
        res.status(400).json({ error: { code: "UPLOAD_ERROR", message } });
        return;
      }
      next(err);
    });
  };

  router.use(requireDatabase);
  router.use(requireAdminAuth);

  // Dashboard overview counts (real live database state)
  router.get("/overview", async (_req, res, next) => {
    try {
      const [
        skillsTotal,
        skillsPub,
        projectsTotal,
        projectsPub,
        experienceTotal,
        educationTotal,
        hackathonsTotal,
        achievementsTotal,
        certificationsTotal,
        mediaTotal,
        messagesTotal,
        messagesUnread,
      ] = await Promise.all([
        SkillModel.countDocuments(),
        SkillModel.countDocuments({ status: "published" }),
        ProjectModel.countDocuments(),
        ProjectModel.countDocuments({ status: "published" }),
        ExperienceModel.countDocuments(),
        EducationModel.countDocuments(),
        HackathonModel.countDocuments(),
        AchievementModel.countDocuments(),
        CertificationModel.countDocuments(),
        MediaModel.countDocuments(),
        MessageModel.countDocuments(),
        MessageModel.countDocuments({ isRead: false }),
      ]);

      res.json({
        data: {
          counts: {
            skills: { total: skillsTotal, published: skillsPub },
            projects: { total: projectsTotal, published: projectsPub },
            experience: { total: experienceTotal },
            education: { total: educationTotal },
            hackathons: { total: hackathonsTotal },
            achievements: { total: achievementsTotal },
            certifications: { total: certificationsTotal },
            media: { total: mediaTotal },
            messages: { total: messagesTotal, unread: messagesUnread },
          },
          authConfigured: isStrongAdminConfig(config),
          authMode: "password-session",
          storageProvider: storage.provider,
        },
      });
    } catch (error) {
      next(error);
    }
  });

  // Singleton: Profile
  router.get("/profile", async (_req, res, next) => {
    try {
      const doc = await ProfileModel.findOne({ key: "primary" }).lean();
      res.json({
        data: doc ? serializeDoc(doc as unknown as Record<string, unknown>) : null,
      });
    } catch (error) {
      next(error);
    }
  });

  router.patch("/profile", originGuard, requireCsrf, async (req, res, next) => {
    try {
      const parsed = profileUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message ?? "Invalid profile data.",
          },
        });
        return;
      }

      const updated = await ProfileModel.findOneAndUpdate(
        { key: "primary" },
        { $set: { ...parsed.data, key: "primary" } },
        { returnDocument: "after", upsert: true, runValidators: true },
      ).lean();

      res.json({
        data: serializeDoc(updated as unknown as Record<string, unknown>),
      });
    } catch (error) {
      next(error);
    }
  });

  // Singleton: Settings & Social Links
  router.get("/settings", async (_req, res, next) => {
    try {
      const doc = await SettingModel.findOne({ key: "primary" }).lean();
      res.json({
        data: doc ? serializeDoc(doc as unknown as Record<string, unknown>) : null,
      });
    } catch (error) {
      next(error);
    }
  });

  router.patch("/settings", originGuard, requireCsrf, async (req, res, next) => {
    try {
      const parsed = settingsUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message ?? "Invalid settings data.",
          },
        });
        return;
      }

      const updated = await SettingModel.findOneAndUpdate(
        { key: "primary" },
        { $set: { ...parsed.data, key: "primary" } },
        { returnDocument: "after", upsert: true, runValidators: true },
      ).lean();

      res.json({
        data: serializeDoc(updated as unknown as Record<string, unknown>),
      });
    } catch (error) {
      next(error);
    }
  });

  // One-click live theme switcher (updates both public site & admin console via MongoDB)
  router.patch("/theme", originGuard, requireCsrf, async (req, res, next) => {
    try {
      const parsed = themeUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: "Choose one of: midnight, emerald-teal, or violet-rose.",
          },
        });
        return;
      }

      const updated = await SettingModel.findOneAndUpdate(
        { key: "primary" },
        {
          $set: { theme: parsed.data.theme },
          $setOnInsert: {
            key: "primary",
            siteTitle: "Mishal S — Portfolio",
            siteDescription: "Personal portfolio of Mishal S.",
            socialLinks: [],
            status: "published",
          },
        },
        { returnDocument: "after", upsert: true, runValidators: true },
      ).lean();

      res.json({
        data: { theme: updated.theme ?? "midnight" },
      });
    } catch (error) {
      next(error);
    }
  });

  // Singleton: Resume metadata (PDF upload & streaming arrives in Phase 5)
  router.get("/resume", async (_req, res, next) => {
    try {
      const doc = await ResumeModel.findOne({ key: "primary" }).lean();
      res.json({
        data: doc ? serializeDoc(doc as unknown as Record<string, unknown>) : null,
      });
    } catch (error) {
      next(error);
    }
  });

  router.patch("/resume", originGuard, requireCsrf, async (req, res, next) => {
    try {
      const parsed = resumeUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message ?? "Invalid resume settings.",
          },
        });
        return;
      }

      const updated = await ResumeModel.findOneAndUpdate(
        { key: "primary" },
        { $set: { ...parsed.data, key: "primary" } },
        { returnDocument: "after", upsert: true, runValidators: true },
      ).lean();

      res.json({
        data: serializeDoc(updated as unknown as Record<string, unknown>),
      });
    } catch (error) {
      next(error);
    }
  });

  // Admin Messages Inbox
  router.get("/messages", async (req, res, next) => {
    try {
      const filter: Record<string, unknown> = {};
      const status = typeof req.query.status === "string" ? req.query.status : "";
      if (status === "unread") filter.isRead = false;
      if (status === "read") filter.isRead = true;

      const docs = await MessageModel.find(filter)
        .select({ ipHash: 0 })
        .sort({ createdAt: -1 })
        .lean();
      res.json({
        data: docs.map((d) => serializeDoc(d as unknown as Record<string, unknown>)),
      });
    } catch (error) {
      next(error);
    }
  });

  router.patch("/messages/:id", originGuard, requireCsrf, async (req, res, next) => {
    try {
      const idCheck = objectIdSchema.safeParse(req.params.id);
      if (!idCheck.success) {
        res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: "Invalid message identifier." },
        });
        return;
      }
      const parsed = messageUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: "Invalid message update." },
        });
        return;
      }
      const updated = await MessageModel.findByIdAndUpdate(
        idCheck.data,
        { $set: { isRead: parsed.data.isRead } },
        { returnDocument: "after", projection: { ipHash: 0 } },
      ).lean();
      if (!updated) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: "Message not found." },
        });
        return;
      }
      res.json({
        data: serializeDoc(updated as unknown as Record<string, unknown>),
      });
    } catch (error) {
      next(error);
    }
  });

  router.delete("/messages/:id", originGuard, requireCsrf, async (req, res, next) => {
    try {
      const idCheck = objectIdSchema.safeParse(req.params.id);
      if (!idCheck.success) {
        res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: "Invalid message identifier." },
        });
        return;
      }
      const deleted = await MessageModel.findByIdAndDelete(idCheck.data).lean();
      if (!deleted) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: "Message not found." },
        });
        return;
      }
      res.json({ data: { deleted: true, id: idCheck.data } });
    } catch (error) {
      next(error);
    }
  });

  // Admin Media Library (magic-byte inspected, random filenames, visibility gated)
  router.get("/media", async (_req, res, next) => {
    try {
      const docs = await MediaModel.find()
        .select({ storageKey: 0 })
        .sort({ createdAt: -1 })
        .lean();
      res.json({
        data: docs.map((d) => {
          const serialized = serializeDoc(d as unknown as Record<string, unknown>);
          return { ...serialized, url: `/media/${serialized.id}` };
        }),
      });
    } catch (error) {
      next(error);
    }
  });

  router.post(
    "/media",
    originGuard,
    requireCsrf,
    handleSingleUpload,
    async (req, res, next) => {
      try {
        if (!req.file || !req.file.buffer || req.file.buffer.length === 0) {
          res.status(400).json({
            error: { code: "UPLOAD_ERROR", message: "Please attach a file to upload." },
          });
          return;
        }

        const metaParsed = mediaUploadMetaSchema.safeParse(req.body);
        if (!metaParsed.success) {
          res.status(400).json({
            error: {
              code: "VALIDATION_ERROR",
              message: metaParsed.error.issues[0]?.message ?? "Invalid media metadata.",
            },
          });
          return;
        }

        const detected = detectAllowedFileType(req.file.buffer);
        if (!detected) {
          res.status(400).json({
            error: {
              code: "UNSUPPORTED_FILE_TYPE",
              message:
                "Only verified PNG, JPEG, WebP images and PDF documents are permitted. SVG, HTML, scripts, and executables are rejected.",
            },
          });
          return;
        }

        if (!isMimeAllowedForCategory(metaParsed.data.category, detected.mimeType)) {
          res.status(400).json({
            error: {
              code: "CATEGORY_FILE_MISMATCH",
              message: `File type ${detected.mimeType} is not allowed for category "${metaParsed.data.category}".`,
            },
          });
          return;
        }

        const maxBytes = maxBytesForMime(detected.mimeType);
        if (req.file.size > maxBytes) {
          res.status(400).json({
            error: {
              code: "FILE_TOO_LARGE",
              message:
                detected.mimeType === "application/pdf"
                  ? "PDF files must be 10 MB or smaller."
                  : "Images must be 5 MB or smaller.",
            },
          });
          return;
        }

        const randomFilename = `${crypto.randomUUID()}${detected.extension}`;
        const safeOriginalName = path
          .basename(req.file.originalname || randomFilename)
          .replace(/[^\w.\- ()]/g, "_")
          .slice(0, 200);

        await storage.putObject(randomFilename, req.file.buffer, detected.mimeType);

        let created;
        try {
          created = await MediaModel.create({
            filename: randomFilename,
            originalName: safeOriginalName,
            mimeType: detected.mimeType,
            sizeBytes: req.file.size,
            storageProvider: storage.provider,
            storageKey: randomFilename,
            category: metaParsed.data.category,
            altText: metaParsed.data.altText,
            caption: metaParsed.data.caption,
            visibility: metaParsed.data.visibility,
          });
        } catch (dbErr) {
          await storage.deleteObject(randomFilename);
          throw dbErr;
        }

        if (metaParsed.data.targetType) {
          const attached = await attachMediaToTarget(
            created._id,
            metaParsed.data.targetType,
            metaParsed.data.targetId,
          );
          if (!attached.ok) {
            await MediaModel.deleteOne({ _id: created._id });
            await storage.deleteObject(randomFilename);
            res.status(attached.status).json({
              error: { code: "ATTACH_FAILED", message: attached.message },
            });
            return;
          }
        }

        const { storageKey: _sk, ...safeObj } = created.toObject() as unknown as Record<
          string,
          unknown
        >;
        const serialized = serializeDoc(safeObj);
        res.status(201).json({
          data: { ...serialized, url: `/media/${serialized.id}` },
        });
      } catch (error) {
        next(error);
      }
    },
  );

  router.patch("/media/:id", originGuard, requireCsrf, async (req, res, next) => {
    try {
      const idCheck = objectIdSchema.safeParse(req.params.id);
      if (!idCheck.success) {
        res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: "Invalid media identifier." },
        });
        return;
      }

      const parsed = mediaUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: "Invalid media update." },
        });
        return;
      }

      const updated = await MediaModel.findByIdAndUpdate(
        idCheck.data,
        { $set: parsed.data },
        { returnDocument: "after", projection: { storageKey: 0 } },
      ).lean();

      if (!updated) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: "Media file not found." },
        });
        return;
      }

      const serialized = serializeDoc(updated as unknown as Record<string, unknown>);
      res.json({
        data: { ...serialized, url: `/media/${serialized.id}` },
      });
    } catch (error) {
      next(error);
    }
  });

  router.post("/media/:id/attach", originGuard, requireCsrf, async (req, res, next) => {
    try {
      const idCheck = objectIdSchema.safeParse(req.params.id);
      if (!idCheck.success) {
        res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: "Invalid media identifier." },
        });
        return;
      }

      const parsed = mediaAttachSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message ?? "Invalid attach request.",
          },
        });
        return;
      }

      const media = await MediaModel.findById(idCheck.data).lean();
      if (!media) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: "Media file not found." },
        });
        return;
      }

      const targetCategoryMap = {
        "profile-photo": "profile",
        "project-thumbnail": "project",
        "project-screenshot": "project",
        "hackathon-gallery": "hackathon",
        "achievement-media": "achievement",
        "certification-media": "certification",
        "resume-pdf": "resume",
      } as const;
      const expectedCategory = targetCategoryMap[parsed.data.targetType];
      if (
        !isMimeAllowedForCategory(
          expectedCategory,
          media.mimeType as Parameters<typeof isMimeAllowedForCategory>[1],
        )
      ) {
        res.status(400).json({
          error: {
            code: "CATEGORY_FILE_MISMATCH",
            message: `Media type ${media.mimeType} cannot be attached to "${parsed.data.targetType}".`,
          },
        });
        return;
      }

      const result = await attachMediaToTarget(
        media._id,
        parsed.data.targetType,
        parsed.data.targetId,
      );
      if (!result.ok) {
        res.status(result.status).json({
          error: { code: "ATTACH_FAILED", message: result.message },
        });
        return;
      }

      res.json({ data: { attached: true } });
    } catch (error) {
      next(error);
    }
  });

  router.delete("/media/:id", originGuard, requireCsrf, async (req, res, next) => {
    try {
      const idCheck = objectIdSchema.safeParse(req.params.id);
      if (!idCheck.success) {
        res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: "Invalid media identifier." },
        });
        return;
      }

      const media = await MediaModel.findByIdAndDelete(idCheck.data).lean();
      if (!media) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: "Media file not found." },
        });
        return;
      }

      await Promise.all([
        detachMediaReferences(media._id),
        storage.deleteObject(media.storageKey),
      ]);

      res.json({ data: { deleted: true, id: idCheck.data } });
    } catch (error) {
      next(error);
    }
  });

  // Collection CRUD modules
  router.use(
    "/skills",
    createCrudHandlers({
      model: SkillModel,
      schema: skillSchema,
      sort: { categoryOrder: 1, order: 1, name: 1 },
      searchFields: ["name", "categoryTitle", "slug"],
      originGuard,
      requireCsrf,
    }),
  );

  router.use(
    "/projects",
    createCrudHandlers({
      model: ProjectModel,
      schema: projectSchema,
      sort: { order: 1, title: 1 },
      searchFields: ["title", "subtitle", "slug"],
      originGuard,
      requireCsrf,
    }),
  );

  router.use(
    "/experience",
    createCrudHandlers({
      model: ExperienceModel,
      schema: experienceSchema,
      sort: { order: 1 },
      searchFields: ["role", "company", "slug"],
      originGuard,
      requireCsrf,
    }),
  );

  router.use(
    "/education",
    createCrudHandlers({
      model: EducationModel,
      schema: educationSchema,
      sort: { order: 1 },
      searchFields: ["institution", "program", "slug"],
      originGuard,
      requireCsrf,
    }),
  );

  router.use(
    "/hackathons",
    createCrudHandlers({
      model: HackathonModel,
      schema: hackathonSchema,
      sort: { order: 1 },
      searchFields: ["event", "organizer", "slug"],
      originGuard,
      requireCsrf,
    }),
  );

  router.use(
    "/achievements",
    createCrudHandlers({
      model: AchievementModel,
      schema: achievementSchema,
      sort: { order: 1 },
      searchFields: ["title", "organization", "slug"],
      originGuard,
      requireCsrf,
    }),
  );

  router.use(
    "/certifications",
    createCrudHandlers({
      model: CertificationModel,
      schema: certificationSchema,
      sort: { order: 1 },
      searchFields: ["title", "issuer", "slug"],
      originGuard,
      requireCsrf,
    }),
  );

  return router;
}
