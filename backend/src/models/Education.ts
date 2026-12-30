import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { PUBLICATION_STATUSES } from "./common.js";

const educationSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    institution: { type: String, required: true, trim: true, maxlength: 160 },
    program: { type: String, required: true, trim: true, maxlength: 160 },
    location: { type: String, required: true, trim: true, maxlength: 120 },
    period: { type: String, required: true, trim: true, maxlength: 80 },
    // Stored privately for optional future approval; stripped from public API unless showScore === true.
    score: { type: String, trim: true, maxlength: 80, default: undefined },
    showScore: { type: Boolean, default: false },
    note: { type: String, trim: true, maxlength: 240, default: undefined },
    order: { type: Number, required: true, default: 0 },
    status: {
      type: String,
      enum: PUBLICATION_STATUSES,
      default: "published",
      index: true,
    },
  },
  {
    collection: "education",
    timestamps: true,
    versionKey: false,
  },
);

educationSchema.index({ status: 1, order: 1 });

export type EducationDoc = InferSchemaType<typeof educationSchema>;

export const EducationModel =
  (mongoose.models.Education as mongoose.Model<EducationDoc> | undefined) ??
  mongoose.model<EducationDoc>("Education", educationSchema);
