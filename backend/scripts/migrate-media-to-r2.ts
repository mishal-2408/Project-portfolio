import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  connectDatabase,
  disconnectDatabase,
  formatSafeDatabaseError,
} from "../src/config/database.js";
import { env, isR2Configured } from "../src/config/env.js";
import { MediaModel } from "../src/models/index.js";
import { createR2StorageService } from "../src/services/storage/r2-storage.service.js";
import { validateStorageKey } from "../src/services/storage/storage.service.js";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(currentDir, "..");

/**
 * Safe, non-destructive one-shot migration helper:
 * Reads existing local files from backend/uploads/ for Media records marked
 * storageProvider="local", uploads them to Cloudflare R2 (skipping keys already
 * present), and updates storageProvider to "object".
 * NEVER deletes local files.
 */
async function main() {
  if (!isR2Configured(env)) {
    throw new Error(
      "Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, and R2_BUCKET_NAME in backend/.env before running this migration.",
    );
  }

  const uploadRoot = path.resolve(backendRoot, env.UPLOAD_DIR);
  const r2 = createR2StorageService(env);

  try {
    await connectDatabase(env.MONGODB_URI);

    const docs = await MediaModel.find({ storageProvider: "local" }).lean();
    if (docs.length === 0) {
      console.log("[migrate-r2] No local media records found. Nothing to migrate.");
      return;
    }

    let uploaded = 0;
    let skippedExisting = 0;
    let missingLocal = 0;

    for (const doc of docs) {
      const safeKey = validateStorageKey(doc.storageKey);
      const localPath = path.resolve(uploadRoot, safeKey);
      if (!localPath.startsWith(`${uploadRoot}${path.sep}`)) {
        throw new Error(`Refusing unsafe path for media id ${doc._id.toString()}`);
      }

      if (await r2.exists(safeKey)) {
        await MediaModel.updateOne(
          { _id: doc._id },
          { $set: { storageProvider: "object" } },
        );
        skippedExisting++;
        continue;
      }

      let bytes: Buffer;
      try {
        bytes = await fs.readFile(localPath);
      } catch {
        console.warn(`[migrate-r2] Local file missing for media id ${doc._id.toString()} — skipping.`);
        missingLocal++;
        continue;
      }

      await r2.putObject(safeKey, bytes, doc.mimeType);
      await MediaModel.updateOne(
        { _id: doc._id },
        { $set: { storageProvider: "object" } },
      );
      uploaded++;
    }

    console.log(
      `[migrate-r2] Done: uploaded=${uploaded}, alreadyInR2=${skippedExisting}, missingLocal=${missingLocal}. Local files were preserved.`,
    );
  } catch (error) {
    console.error(`[migrate-r2] Failed: ${formatSafeDatabaseError(error)}`);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}

void main();
