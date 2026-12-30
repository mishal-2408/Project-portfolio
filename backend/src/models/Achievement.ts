import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { PUBLICATION_STATUSES } from "./common.js";

const achievementSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    date: { type: String, required: true, trim: true, maxlength: 60 },
    distinction: { type: String, required: true, trim: true, maxlength: 60 },
    organization: { type: String, required: true, trim: true, maxlength: 140 },
    context: { type: String, required: true, trim: true, maxlength: 400 },
    verificationType: {
      type: String,
      enum: ["award-entry", "project-association"],
      default: "award-entry",
    },
    mediaIds: {
      type: [{ type: Schema.Types.ObjectId, ref: "Media" }],
      default: [],
    },
    order: { type: Number, required: true, default: 0 },
    status: {
      type: String,
      enum: PUBLICATION_STATUSES,
      default: "published",
      index: true,
    },
  },
  {
    collection: "achievements",
    timestamps: true,
    versionKey: false,
  },
);

achievementSchema.index({ status: 1, order: 1 });

export type AchievementDoc = InferSchemaType<typeof achievementSchema>;

export const AchievementModel =
  (mongoose.models.Achievement as mongoose.Model<AchievementDoc> | undefined) ??
  mongoose.model<AchievementDoc>("Achievement", achievementSchema);
