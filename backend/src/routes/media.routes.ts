import { Router, type Request } from "express";
import type { AppEnv } from "../config/env.js";
import { requireDatabase } from "../middleware/requireDatabase.js";
import { AdminModel, MediaModel, SessionModel } from "../models/index.js";
import { getCookieNames, sha256Hex } from "../services/auth/auth.utils.js";
import type { StorageService } from "../services/storage/storage.service.js";
import { objectIdSchema } from "../validators/admin.validators.js";

async function hasValidAdminSession(req: Request, config: AppEnv): Promise<boolean> {
  if (!config.SESSION_SECRET || config.SESSION_SECRET.length < 32) return false;
  const cookieNames = getCookieNames(config);
  const rawToken = req.cookies?.[cookieNames.session];
  if (typeof rawToken !== "string" || rawToken.length < 20) return false;

  const now = new Date();
  const session = await SessionModel.findOne({ tokenHash: sha256Hex(rawToken) }).lean();
  if (!session || session.expiresAt <= now || session.absoluteExpiresAt <= now) {
    return false;
  }
  const admin = await AdminModel.exists({ _id: session.adminId });
  return Boolean(admin);
}

export function createMediaStreamRouter(
  config: AppEnv,
  storage: StorageService,
): Router {
  const router = Router();

  router.use(requireDatabase);

  router.get("/:id", async (req, res, next) => {
    try {
      const idCheck = objectIdSchema.safeParse(req.params.id);
      if (!idCheck.success) {
        res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: "Invalid media identifier." },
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

      if (media.visibility !== "public") {
        const allowed = await hasValidAdminSession(req, config);
        if (!allowed) {
          res.status(403).json({
            error: {
              code: "FORBIDDEN",
              message: "This media asset is private.",
            },
          });
          return;
        }
      }

      const exists = await storage.exists(media.storageKey);
      if (!exists) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: "Stored file could not be located." },
        });
        return;
      }

      const stream = await storage.getObjectStream(media.storageKey);

      res.setHeader("Content-Type", media.mimeType);
      if (typeof media.sizeBytes === "number" && media.sizeBytes > 0) {
        res.setHeader("Content-Length", String(media.sizeBytes));
      }
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
      res.setHeader(
        "Content-Disposition",
        `${req.query.download === "1" ? "attachment" : "inline"}; filename="${media.filename}"`,
      );
      res.setHeader(
        "Cache-Control",
        media.visibility === "public"
          ? "public, max-age=300, must-revalidate"
          : "private, no-store",
      );

      stream.on("error", (err) => {
        if (!res.headersSent) {
          next(err);
        } else {
          res.destroy(err);
        }
      });
      stream.pipe(res);
    } catch (error) {
      next(error);
    }
  });

  return router;
}
