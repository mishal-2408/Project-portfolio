import type { Request, RequestHandler } from "express";
import type { Types } from "mongoose";
import type { AppEnv } from "../../config/env.js";
import { AdminModel, SessionModel } from "../../models/index.js";
import {
  clearAuthCookie,
  deriveCsrfToken,
  getCookieNames,
  safeEqualHex,
  SESSION_IDLE_TTL_MS,
  sha256Hex,
} from "./auth.utils.js";

export interface AuthenticatedAdminContext {
  adminId: Types.ObjectId;
  username: string;
  sessionId: Types.ObjectId;
  sessionTokenHash: string;
  csrfToken: string;
  expiresAt: Date;
  absoluteExpiresAt: Date;
}

export interface AuthedRequest extends Request {
  adminAuth?: AuthenticatedAdminContext;
}

function getRequestOrigin(req: Request): string | null {
  const originHeader = req.get("origin");
  if (originHeader) return originHeader.replace(/\/$/, "");

  const referer = req.get("referer");
  if (referer) {
    try {
      return new URL(referer).origin;
    } catch {
      return null;
    }
  }
  return null;
}

export function createOriginGuard(config: AppEnv): RequestHandler {
  return (req, res, next) => {
    const requestOrigin = getRequestOrigin(req);
    if (!requestOrigin || requestOrigin !== config.FRONTEND_ORIGIN) {
      res.status(403).json({
        error: {
          code: "INVALID_ORIGIN",
          message: "Request origin is not permitted.",
        },
      });
      return;
    }
    next();
  };
}

export function createRequireAdminAuth(config: AppEnv): RequestHandler {
  const cookieNames = getCookieNames(config);

  return async (req: AuthedRequest, res, next) => {
    try {
      if (!config.SESSION_SECRET || config.SESSION_SECRET.length < 32) {
        res.status(503).json({
          error: {
            code: "AUTH_NOT_CONFIGURED",
            message: "Admin authentication is not configured on this server.",
          },
        });
        return;
      }

      const rawToken = req.cookies?.[cookieNames.session];
      if (typeof rawToken !== "string" || rawToken.length < 20) {
        res.status(401).json({
          error: { code: "UNAUTHORIZED", message: "Authentication required." },
        });
        return;
      }

      const tokenHash = sha256Hex(rawToken);
      const now = new Date();
      const session = await SessionModel.findOne({ tokenHash }).lean();

      if (
        !session ||
        session.expiresAt <= now ||
        session.absoluteExpiresAt <= now
      ) {
        if (session) {
          await SessionModel.deleteOne({ _id: session._id });
        }
        clearAuthCookie(res, cookieNames.session, config);
        res.status(401).json({
          error: { code: "SESSION_EXPIRED", message: "Session expired. Please sign in again." },
        });
        return;
      }

      const admin = await AdminModel.findById(session.adminId)
        .select({ _id: 1, username: 1 })
        .lean();
      if (!admin) {
        await SessionModel.deleteOne({ _id: session._id });
        clearAuthCookie(res, cookieNames.session, config);
        res.status(401).json({
          error: { code: "UNAUTHORIZED", message: "Authentication required." },
        });
        return;
      }

      const nextIdleExpiry = new Date(
        Math.min(now.getTime() + SESSION_IDLE_TTL_MS, session.absoluteExpiresAt.getTime()),
      );

      await SessionModel.updateOne(
        { _id: session._id },
        { $set: { lastSeenAt: now, expiresAt: nextIdleExpiry } },
      );

      const csrfToken = deriveCsrfToken(tokenHash, config.SESSION_SECRET);

      req.adminAuth = {
        adminId: admin._id,
        username: admin.username,
        sessionId: session._id,
        sessionTokenHash: tokenHash,
        csrfToken,
        expiresAt: nextIdleExpiry,
        absoluteExpiresAt: session.absoluteExpiresAt,
      };

      next();
    } catch (error) {
      next(error);
    }
  };
}

export function createRequireCsrf(config: AppEnv): RequestHandler {
  return async (req: AuthedRequest, res, next) => {
    try {
      const ctx = req.adminAuth;
      if (!ctx || !config.SESSION_SECRET) {
        res.status(401).json({
          error: { code: "UNAUTHORIZED", message: "Authentication required." },
        });
        return;
      }

      const headerToken = req.get("x-csrf-token");
      if (typeof headerToken !== "string" || headerToken.length < 16) {
        res.status(403).json({
          error: { code: "CSRF_INVALID", message: "Missing or invalid CSRF token." },
        });
        return;
      }

      const session = await SessionModel.findById(ctx.sessionId)
        .select({ csrfTokenHash: 1 })
        .lean();

      if (!session || !safeEqualHex(sha256Hex(headerToken), session.csrfTokenHash)) {
        res.status(403).json({
          error: { code: "CSRF_INVALID", message: "Missing or invalid CSRF token." },
        });
        return;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}
