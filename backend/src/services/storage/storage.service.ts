import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import type { Readable } from "node:stream";

export interface StorageService {
  readonly provider: "local" | "object";
  putObject(key: string, data: Buffer, contentType?: string): Promise<void>;
  getObjectStream(key: string): Promise<Readable>;
  deleteObject(key: string): Promise<void>;
  exists(key: string): Promise<boolean>;
}

export function validateStorageKey(storageKey: string): string {
  if (
    !storageKey ||
    storageKey.includes("\0") ||
    storageKey.includes("..") ||
    path.isAbsolute(storageKey)
  ) {
    throw new Error("Invalid storage key.");
  }
  const normalized = storageKey.replaceAll("\\", "/");
  if (!/^[a-zA-Z0-9._-]+$/.test(normalized)) {
    throw new Error("Storage key contains disallowed characters.");
  }
  return normalized;
}

/**
 * Local persistent disk storage adapter for development.
 * Use Cloudflare R2 (r2-storage.service.ts) in production on Render/serverless hosts.
 */
export function createLocalStorageService(baseDir: string): StorageService {
  const resolvedRoot = path.resolve(baseDir);

  function resolveSafePath(storageKey: string): string {
    const normalized = validateStorageKey(storageKey);
    const target = path.resolve(resolvedRoot, normalized);
    if (!target.startsWith(`${resolvedRoot}${path.sep}`)) {
      throw new Error("Storage path escaped upload root.");
    }
    return target;
  }

  return {
    provider: "local",

    async putObject(key: string, data: Buffer): Promise<void> {
      await fsp.mkdir(resolvedRoot, { recursive: true });
      const target = resolveSafePath(key);
      await fsp.writeFile(target, data, { flag: "wx" });
    },

    async getObjectStream(key: string): Promise<Readable> {
      const target = resolveSafePath(key);
      return fs.createReadStream(target);
    },

    async deleteObject(key: string): Promise<void> {
      const target = resolveSafePath(key);
      try {
        await fsp.unlink(target);
      } catch (error) {
        if (
          typeof error === "object" &&
          error !== null &&
          "code" in error &&
          (error as { code?: string }).code === "ENOENT"
        ) {
          return;
        }
        throw error;
      }
    },

    async exists(key: string): Promise<boolean> {
      const target = resolveSafePath(key);
      try {
        await fsp.access(target, fs.constants.R_OK);
        return true;
      } catch {
        return false;
      }
    },
  };
}
