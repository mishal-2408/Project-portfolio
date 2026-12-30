import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { PUBLICATION_STATUSES } from "./common.js";

const resumeSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "primary", trim: true },
    label: { type: String, required: true, trim: true, maxlength: 120 },
    mediaId: { type: Schema.Types.ObjectId, ref: "Media", default: null },
    isApprovedPublic: { type: Boolean, default: false },
    updatedNote: { type: String, trim: true, maxlength: 240, default: "" },
    status: {
      type: String,
      enum: PUBLICATION_STATUSES,
      default: "draft",
      index: true,
    },
  },
  {
    collection: "resumes",
    timestamps: true,
    versionKey: false,
  },
);

export type ResumeDoc = InferSchemaType<typeof resumeSchema>;

export const ResumeModel =
  (mongoose.models.Resume as mongoose.Model<ResumeDoc> | undefined) ??
  mongoose.model<ResumeDoc>("Resume", resumeSchema);
