import path from "node:path";
import { fileURLToPath } from "node:url";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import {
  getDatabaseStatus as defaultGetDatabaseStatus,
  type DatabaseStatus,
} from "./config/database.js";
import { env, type AppEnv } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { createAdminRouter } from "./routes/admin.routes.js";
import { createAuthRouter } from "./routes/auth.routes.js";
import { createHealthRouter } from "./routes/health.routes.js";
import { createMediaStreamRouter } from "./routes/media.routes.js";
import { createPublicRouter } from "./routes/public.routes.js";
import { createStorageServiceFromEnv } from "./services/storage/r2-storage.service.js";
import type { StorageService } from "./services/storage/storage.service.js";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(currentDir, "..");

export const API_VERSION = "0.1.0";

export interface CreateAppOptions {
  config?: AppEnv;
  getDatabaseStatus?: () => DatabaseStatus;
  storageService?: StorageService;
}

export function createApp(options: CreateAppOptions = {}) {
  const config = options.config ?? env;
  const getDatabaseStatus = options.getDatabaseStatus ?? defaultGetDatabaseStatus;
  const storageService =
    options.storageService ??
    createStorageServiceFromEnv(config, path.resolve(backendRoot, config.UPLOAD_DIR));

  const app = express();
  app.disable("x-powered-by");

  // Trust Render / reverse-proxy headers in production so rate limiting & req.ip are accurate.
  const trustProxyHops =
    config.TRUST_PROXY !== undefined
      ? config.TRUST_PROXY
      : config.NODE_ENV === "production"
        ? 1
        : 0;
  if (trustProxyHops > 0) {
    app.set("trust proxy", trustProxyHops);
  }

  // Baseline security headers; CSP is tuned on frontend HTML responses.
  app.use(helmet());

  app.use(
    cors({
      origin(origin, callback) {
        // Allow server-side proxy requests (Next.js/Vercel rewrites) and non-browser probes without Origin.
        if (!origin) {
          callback(null, true);
          return;
        }
        callback(null, origin === config.FRONTEND_ORIGIN);
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "X-CSRF-Token"],
    }),
  );

  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  const apiLimiter = rateLimit({
    windowMs: 60 * 1000,
    // Higher general allowance in production since Vercel SSR requests share proxy egress IPs.
    // Strict per-endpoint limiters still protect /api/auth/login and /api/public/contact.
    limit: config.NODE_ENV === "production" ? 300 : 120,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      error: {
        code: "RATE_LIMITED",
        message: "Too many requests. Please try again shortly.",
      },
    },
  });

  app.use("/api", apiLimiter);

  app.use(
    "/api",
    createHealthRouter({
      getDatabaseStatus,
      environment: config.NODE_ENV,
      version: API_VERSION,
    }),
  );

  app.use("/api/public", createPublicRouter(config));
  app.use("/api/auth", createAuthRouter({ config }));
  app.use("/api/admin", createAdminRouter(config, storageService));
  app.use("/media", createMediaStreamRouter(config, storageService));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
