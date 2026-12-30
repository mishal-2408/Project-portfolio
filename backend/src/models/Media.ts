import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { MEDIA_CATEGORIES, MEDIA_VISIBILITIES } from "./common.js";

const mediaSchema = new Schema(
  {
    filename: { type: String, required: true, unique: true, trim: true },
    originalName: { type: String, required: true, trim: true, maxlength: 200 },
    mimeType: { type: String, required: true, trim: true, maxlength: 100 },
    sizeBytes: { type: Number, required: true, min: 1 },
    storageProvider: { type: String, enum: ["local", "object"], default: "local" },
    storageKey: { type: String, required: true, unique: true, trim: true },
    category: { type: String, enum: MEDIA_CATEGORIES, required: true, index: true },
    altText: { type: String, trim: true, maxlength: 240, default: "" },
    caption: { type: String, trim: true, maxlength: 300, default: "" },
    visibility: {
      type: String,
      enum: MEDIA_VISIBILITIES,
      default: "private",
      index: true,
    },
  },
  {
    collection: "media",
    timestamps: true,
    versionKey: false,
  },
);

export type MediaDoc = InferSchemaType<typeof mediaSchema>;

export const MediaModel =
  (mongoose.models.Media as mongoose.Model<MediaDoc> | undefined) ??
  mongoose.model<MediaDoc>("Media", mediaSchema);
