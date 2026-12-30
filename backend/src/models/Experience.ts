import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { PUBLICATION_STATUSES } from "./common.js";

const experienceSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    role: { type: String, required: true, trim: true, maxlength: 160 },
    company: { type: String, required: true, trim: true, maxlength: 140 },
    location: { type: String, required: true, trim: true, maxlength: 120 },
    period: { type: String, required: true, trim: true, maxlength: 80 },
    duration: { type: String, required: true, trim: true, maxlength: 60 },
    highlights: { type: [String], default: [] },
    order: { type: Number, required: true, default: 0 },
    status: {
      type: String,
      enum: PUBLICATION_STATUSES,
      default: "published",
      index: true,
    },
  },
  {
    collection: "experiences",
    timestamps: true,
    versionKey: false,
  },
);

experienceSchema.index({ status: 1, order: 1 });

export type ExperienceDoc = InferSchemaType<typeof experienceSchema>;

export const ExperienceModel =
  (mongoose.models.Experience as mongoose.Model<ExperienceDoc> | undefined) ??
  mongoose.model<ExperienceDoc>("Experience", experienceSchema);
