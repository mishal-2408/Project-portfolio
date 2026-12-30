import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import type { CookieOptions, Response } from "express";
import type { AppEnv } from "../../config/env.js";

export const BCRYPT_COST = 12;
export const SESSION_IDLE_TTL_MS = 30 * 60 * 1000; // 30 minutes
export const SESSION_ABSOLUTE_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

// Precomputed valid dummy bcrypt hash (cost 12) for constant-time rejection when user is absent.
const DUMMY_PASSWORD_HASH =
  "$2b$12$C6UzMDM.H6dfI/f/IKxGhu6S6lX9O0s3iC8h9l9G1vC3h6i9N1Z0C";

export function getCookieNames(config: AppEnv) {
  const prefix = config.NODE_ENV === "production" ? "__Host-" : "";
  return {
    session: `${prefix}mp_sid`,
  };
}

export function buildCookieOptions(config: AppEnv, maxAgeMs: number): CookieOptions {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: config.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeMs,
  };
}

export function clearAuthCookie(res: Response, name: string, config: AppEnv): void {
  res.clearCookie(name, {
    httpOnly: true,
    sameSite: "lax",
    secure: config.NODE_ENV === "production",
    path: "/",
  });
}

export function generateOpaqueToken(): string {
  return crypto.randomBytes(32).toString("base64url");
}

export function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value, "utf8").digest("hex");
}

export function deriveCsrfToken(sessionTokenHash: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(`csrf:${sessionTokenHash}`, "utf8")
    .digest("base64url");
}

export function safeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_COST);
}

export async function verifyPassword(
  password: string,
  storedHash?: string | null,
): Promise<boolean> {
  const target = storedHash && storedHash.length > 0 ? storedHash : DUMMY_PASSWORD_HASH;
  const matched = await bcrypt.compare(password, target);
  return Boolean(storedHash && storedHash.length > 0 && matched);
}

export function isStrongAdminConfig(config: AppEnv): boolean {
  return Boolean(
    config.SESSION_SECRET &&
      config.SESSION_SECRET.length >= 32 &&
      config.ADMIN_USERNAME,
  );
}
