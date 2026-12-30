import type { MediaCategory } from "../models/common.js";

export type AllowedMimeType =
  | "image/png"
  | "image/jpeg"
  | "image/webp"
  | "application/pdf";

export interface DetectedFileType {
  mimeType: AllowedMimeType;
  extension: ".png" | ".jpg" | ".webp" | ".pdf";
}

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPEG_MAGIC = Buffer.from([0xff, 0xd8, 0xff]);
const PDF_MAGIC = Buffer.from("%PDF-", "ascii");
const RIFF_MAGIC = Buffer.from("RIFF", "ascii");
const WEBP_MAGIC = Buffer.from("WEBP", "ascii");

/**
 * Verifies actual file bytes (magic headers) instead of trusting extensions or client MIME headers.
 * Rejects SVG, HTML, scripts, executables, archives, and spoofed files.
 */
export function detectAllowedFileType(buffer: Buffer): DetectedFileType | null {
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(PNG_MAGIC)) {
    return { mimeType: "image/png", extension: ".png" };
  }
  if (buffer.length >= 3 && buffer.subarray(0, 3).equals(JPEG_MAGIC)) {
    return { mimeType: "image/jpeg", extension: ".jpg" };
  }
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).equals(RIFF_MAGIC) &&
    buffer.subarray(8, 12).equals(WEBP_MAGIC)
  ) {
    return { mimeType: "image/webp", extension: ".webp" };
  }
  if (buffer.length >= 5 && buffer.subarray(0, 5).equals(PDF_MAGIC)) {
    return { mimeType: "application/pdf", extension: ".pdf" };
  }
  return null;
}

export function isMimeAllowedForCategory(
  category: MediaCategory,
  mimeType: AllowedMimeType,
): boolean {
  const isImage =
    mimeType === "image/png" ||
    mimeType === "image/jpeg" ||
    mimeType === "image/webp";
  const isPdf = mimeType === "application/pdf";

  switch (category) {
    case "resume":
      return isPdf;
    case "certification":
      return isImage || isPdf;
    case "profile":
    case "project":
    case "hackathon":
    case "achievement":
      return isImage;
  }
}

export function maxBytesForMime(mimeType: AllowedMimeType): number {
  return mimeType === "application/pdf" ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
}
