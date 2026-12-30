import { Readable } from "node:stream";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { isR2Configured, type AppEnv } from "../../config/env.js";
import {
  createLocalStorageService,
  validateStorageKey,
  type StorageService,
} from "./storage.service.js";

function normalizePrefix(raw?: string): string {
  if (!raw) return "";
  const cleaned = raw.trim().replace(/^\/+|\/+$/g, "");
  if (!cleaned) return "";
  if (cleaned.includes("..") || cleaned.includes("\0") || !/^[a-zA-Z0-9._/-]+$/.test(cleaned)) {
    throw new Error("Invalid R2_KEY_PREFIX configuration.");
  }
  return `${cleaned}/`;
}

function isNotFoundError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  const err = error as { name?: string; $metadata?: { httpStatusCode?: number } };
  return (
    err.name === "NotFound" ||
    err.name === "NoSuchKey" ||
    err.$metadata?.httpStatusCode === 404
  );
}

/**
 * Private Cloudflare R2 storage adapter (S3-compatible API).
 * Keep the R2 bucket PRIVATE — all downloads stream through Express /media/:id
 * with strict public/private visibility checks and safe headers.
 */
export function createR2StorageService(config: AppEnv): StorageService {
  if (!isR2Configured(config)) {
    throw new Error(
      "STORAGE_PROVIDER=r2 requires R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, and R2_BUCKET_NAME.",
    );
  }

  const bucket = config.R2_BUCKET_NAME!;
  const prefix = normalizePrefix(config.R2_KEY_PREFIX);
  const endpoint = `https://${config.R2_ACCOUNT_ID!}.r2.cloudflarestorage.com`;

  const client = new S3Client({
    region: "auto",
    endpoint,
    forcePathStyle: true,
    credentials: {
      accessKeyId: config.R2_ACCESS_KEY_ID!,
      secretAccessKey: config.R2_SECRET_ACCESS_KEY!,
    },
  });

  function objectKey(storageKey: string): string {
    return `${prefix}${validateStorageKey(storageKey)}`;
  }

  return {
    provider: "object",

    async putObject(key: string, data: Buffer, contentType?: string): Promise<void> {
      await client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: objectKey(key),
          Body: data,
          ContentType: contentType ?? "application/octet-stream",
        }),
      );
    },

    async getObjectStream(key: string): Promise<Readable> {
      const response = await client.send(
        new GetObjectCommand({
          Bucket: bucket,
          Key: objectKey(key),
        }),
      );
      if (!response.Body) {
        throw new Error("R2 returned an empty object body.");
      }
      if (response.Body instanceof Readable) {
        return response.Body;
      }
      if (
        typeof (response.Body as { transformToByteArray?: () => Promise<Uint8Array> })
          .transformToByteArray === "function"
      ) {
        const bytes = await (
          response.Body as { transformToByteArray: () => Promise<Uint8Array> }
        ).transformToByteArray();
        return Readable.from(Buffer.from(bytes));
      }
      throw new Error("Unsupported R2 response body stream.");
    },

    async deleteObject(key: string): Promise<void> {
      try {
        await client.send(
          new DeleteObjectCommand({
            Bucket: bucket,
            Key: objectKey(key),
          }),
        );
      } catch (error) {
        if (isNotFoundError(error)) return;
        throw error;
      }
    },

    async exists(key: string): Promise<boolean> {
      const resolvedKey = objectKey(key);
      try {
        await client.send(
          new HeadObjectCommand({
            Bucket: bucket,
            Key: resolvedKey,
          }),
        );
        return true;
      } catch (error) {
        if (isNotFoundError(error)) return false;
        throw error;
      }
    },
  };
}

export function createStorageServiceFromEnv(
  config: AppEnv,
  localUploadDir: string,
): StorageService {
  if (config.STORAGE_PROVIDER === "r2") {
    return createR2StorageService(config);
  }
  return createLocalStorageService(localUploadDir);
}
