import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import type { AppEnv } from "../config/env.js";
import { requireDatabase } from "../middleware/requireDatabase.js";
import { AdminModel, SessionModel } from "../models/index.js";
import {
  createOriginGuard,
  createRequireAdminAuth,
  createRequireCsrf,
  type AuthedRequest,
} from "../services/auth/auth.middleware.js";
import {
  buildCookieOptions,
  clearAuthCookie,
  deriveCsrfToken,
  generateOpaqueToken,
  getCookieNames,
  hashPassword,
  isStrongAdminConfig,
  SESSION_ABSOLUTE_TTL_MS,
  SESSION_IDLE_TTL_MS,
  sha256Hex,
  verifyPassword,
} from "../services/auth/auth.utils.js";
import {
  changePasswordSchema,
  loginSchema,
} from "../validators/admin.validators.js";

interface AuthRouterDeps {
  config: AppEnv;
}

export function createAuthRouter({ config }: AuthRouterDeps): Router {
  const router = Router();
  const cookieNames = getCookieNames(config);
  const originGuard = createOriginGuard(config);
  const requireAdminAuth = createRequireAdminAuth(config);
  const requireCsrf = createRequireCsrf(config);

  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      error: {
        code: "RATE_LIMITED",
        message: "Too many sign-in attempts. Please try again later.",
      },
    },
  });

  router.use(requireDatabase);

  // Single-stage owner authentication: username + password -> durable MongoDB session + CSRF token.
  router.post("/login", loginLimiter, originGuard, async (req, res, next) => {
    try {
      if (!isStrongAdminConfig(config) || !config.ADMIN_USERNAME || !config.SESSION_SECRET) {
        res.status(503).json({
          error: {
            code: "AUTH_NOT_CONFIGURED",
            message: "Admin authentication is not configured on this server.",
          },
        });
        return;
      }

      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: "Invalid login payload." },
        });
        return;
      }

      const normalizedUsername = parsed.data.username.toLowerCase();
      const expectedEnvUsername = config.ADMIN_USERNAME.trim().toLowerCase();

      const admin = await AdminModel.findOne({ ownerKey: "owner" }).lean();
      const passwordOk = await verifyPassword(parsed.data.password, admin?.passwordHash);

      if (
        !admin ||
        !passwordOk ||
        normalizedUsername !== admin.username ||
        normalizedUsername !== expectedEnvUsername
      ) {
        res.status(401).json({
          error: { code: "INVALID_CREDENTIALS", message: "Invalid username or password." },
        });
        return;
      }

      // Session fixation protection: revoke any pre-existing session cookie.
      const previousToken = req.cookies?.[cookieNames.session];
      if (typeof previousToken === "string" && previousToken.length >= 20) {
        await SessionModel.deleteOne({ tokenHash: sha256Hex(previousToken) });
      }

      const sessionToken = generateOpaqueToken();
      const sessionTokenHash = sha256Hex(sessionToken);
      const csrfToken = deriveCsrfToken(sessionTokenHash, config.SESSION_SECRET);
      const issuedAt = new Date();
      const absoluteExpiresAt = new Date(issuedAt.getTime() + SESSION_ABSOLUTE_TTL_MS);
      const expiresAt = new Date(issuedAt.getTime() + SESSION_IDLE_TTL_MS);

      await SessionModel.create({
        tokenHash: sessionTokenHash,
        adminId: admin._id,
        csrfTokenHash: sha256Hex(csrfToken),
        lastSeenAt: issuedAt,
        absoluteExpiresAt,
        expiresAt,
      });

      res.cookie(
        cookieNames.session,
        sessionToken,
        buildCookieOptions(config, SESSION_ABSOLUTE_TTL_MS),
      );

      res.json({
        data: {
          authenticated: true,
          username: admin.username,
          csrfToken,
          expiresAt: expiresAt.toISOString(),
          absoluteExpiresAt: absoluteExpiresAt.toISOString(),
        },
      });
    } catch (error) {
      next(error);
    }
  });

  // Current authenticated owner session info (+ deterministic CSRF token).
  router.get("/me", requireAdminAuth, (req: AuthedRequest, res) => {
    const ctx = req.adminAuth!;
    res.json({
      data: {
        authenticated: true,
        username: ctx.username,
        csrfToken: ctx.csrfToken,
        expiresAt: ctx.expiresAt.toISOString(),
        absoluteExpiresAt: ctx.absoluteExpiresAt.toISOString(),
      },
    });
  });

  // Logout: revokes durable server-side session & clears cookie.
  router.post(
    "/logout",
    originGuard,
    requireAdminAuth,
    requireCsrf,
    async (req: AuthedRequest, res, next) => {
      try {
        await SessionModel.deleteOne({ _id: req.adminAuth!.sessionId });
        clearAuthCookie(res, cookieNames.session, config);
        res.json({ data: { loggedOut: true } });
      } catch (error) {
        next(error);
      }
    },
  );

  // Re-authenticated password change (invalidates all OTHER active sessions).
  router.post(
    "/change-password",
    originGuard,
    requireAdminAuth,
    requireCsrf,
    async (req: AuthedRequest, res, next) => {
      try {
        const parsed = changePasswordSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({
            error: {
              code: "VALIDATION_ERROR",
              message: parsed.error.issues[0]?.message ?? "Invalid password payload.",
            },
          });
          return;
        }

        const ctx = req.adminAuth!;
        const admin = await AdminModel.findById(ctx.adminId);
        if (!admin) {
          res.status(401).json({
            error: { code: "UNAUTHORIZED", message: "Authentication required." },
          });
          return;
        }

        const currentOk = await verifyPassword(
          parsed.data.currentPassword,
          admin.passwordHash,
        );
        if (!currentOk) {
          res.status(401).json({
            error: {
              code: "INVALID_CREDENTIALS",
              message: "Current password is incorrect.",
            },
          });
          return;
        }

        admin.passwordHash = await hashPassword(parsed.data.newPassword);
        admin.passwordChangedAt = new Date();
        await admin.save();

        await SessionModel.deleteMany({
          adminId: admin._id,
          _id: { $ne: ctx.sessionId },
        });

        res.json({ data: { changed: true } });
      } catch (error) {
        next(error);
      }
    },
  );

  return router;
}
