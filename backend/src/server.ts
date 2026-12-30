import { createApp } from "./app.js";
import {
  connectDatabase,
  disconnectDatabase,
  formatSafeDatabaseError,
} from "./config/database.js";
import { env, isAdminAuthConfigured, isR2Configured } from "./config/env.js";

async function startServer(): Promise<void> {
  if (env.STORAGE_PROVIDER === "r2" && !isR2Configured(env)) {
    throw new Error(
      "STORAGE_PROVIDER=r2 is set, but R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, or R2_BUCKET_NAME is missing.",
    );
  }

  try {
    await connectDatabase(env.MONGODB_URI);
    console.log("[database] Connected to MongoDB database.");
  } catch (error) {
    console.error(
      `[database] Initial MongoDB connection failed: ${formatSafeDatabaseError(error)}`,
    );
    console.error(
      "[database] API will still start and report status 'degraded' (HTTP 503) on /api/health.",
    );
  }

  if (!isAdminAuthConfigured(env)) {
    console.log(
      "[auth] Admin auth secrets (SESSION_SECRET / ADMIN_USERNAME) are not configured yet. Admin login remains fail-closed.",
    );
  }

  if (env.NODE_ENV === "production" && env.STORAGE_PROVIDER === "local") {
    console.warn(
      "[storage] WARNING: NODE_ENV=production with STORAGE_PROVIDER=local. Cloud hosts like Render have ephemeral disks — configure STORAGE_PROVIDER=r2 for persistent media.",
    );
  }

  const host =
    env.HOST ?? (env.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1");
  const app = createApp({ config: env });
  const server = app.listen(env.PORT, host, () => {
    console.log(
      `[api] mishal-portfolio backend listening on http://${host}:${env.PORT} (storage=${env.STORAGE_PROVIDER})`,
    );
  });

  const shutdown = async (signal: string) => {
    console.log(`[api] Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      try {
        await disconnectDatabase();
      } catch (error) {
        console.error(
          `[database] Error during disconnect: ${formatSafeDatabaseError(error)}`,
        );
      } finally {
        process.exit(0);
      }
    });
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

startServer().catch((error) => {
  console.error("[startup]", error instanceof Error ? error.message : error);
  process.exit(1);
});
