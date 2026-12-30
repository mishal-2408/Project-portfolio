import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { z } from "zod";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(currentDir, "../..");

dotenv.config({ path: path.join(backendRoot, ".env") });

const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const optionalString = z.preprocess(emptyToUndefined, z.string().min(1).optional());

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  // Leave blank to default automatically: 0.0.0.0 in production (Render), 127.0.0.1 locally.
  HOST: optionalString,
  // Number of trusted reverse-proxy hops (defaults to 1 in production behind Render).
  TRUST_PROXY: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(0).max(5).optional(),
  ),
  MONGODB_URI: z
    .string()
    .min(1)
    .default("mongodb://127.0.0.1:27017/mishal_portfolio")
    .refine(
      (uri) => uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://"),
      "MONGODB_URI must start with mongodb:// or mongodb+srv://",
    ),
  FRONTEND_ORIGIN: z
    .string()
    .default("http://localhost:3000")
    .refine((value) => {
      try {
        const parsed = new URL(value);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    }, "FRONTEND_ORIGIN must be a valid http:// or https:// URL"),

  // Media storage: "local" for development, "r2" for Cloudflare R2 in production.
  STORAGE_PROVIDER: z.enum(["local", "r2"]).default("local"),
  UPLOAD_DIR: z.string().min(1).default("./uploads"),
  R2_ACCOUNT_ID: optionalString,
  R2_ACCESS_KEY_ID: optionalString,
  R2_SECRET_ACCESS_KEY: optionalString,
  R2_BUCKET_NAME: optionalString,
  R2_KEY_PREFIX: optionalString,

  // Single-owner admin auth config (server-side only; admin auth fails closed if absent).
  SESSION_SECRET: optionalString,
  ADMIN_USERNAME: optionalString,
});

export type AppEnv = z.infer<typeof envSchema>;

export function parseEnv(raw: NodeJS.ProcessEnv): AppEnv {
  const result = envSchema.safeParse(raw);
  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid backend environment configuration: ${issues}`);
  }

  return {
    ...result.data,
    FRONTEND_ORIGIN: result.data.FRONTEND_ORIGIN.replace(/\/$/, ""),
  };
}

export function isAdminAuthConfigured(config: AppEnv): boolean {
  return Boolean(
    config.SESSION_SECRET &&
      config.SESSION_SECRET.length >= 32 &&
      config.ADMIN_USERNAME,
  );
}

export function isR2Configured(config: AppEnv): boolean {
  return Boolean(
    config.R2_ACCOUNT_ID &&
      config.R2_ACCESS_KEY_ID &&
      config.R2_SECRET_ACCESS_KEY &&
      config.R2_BUCKET_NAME,
  );
}

export const env: AppEnv = parseEnv(process.env);
