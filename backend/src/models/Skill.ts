import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { PUBLICATION_STATUSES, SKILL_FALLBACK_ICONS } from "./common.js";

const skillSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    categoryKey: { type: String, required: true, trim: true, lowercase: true, index: true },
    categoryTitle: { type: String, required: true, trim: true, maxlength: 80 },
    categoryDescription: { type: String, required: true, trim: true, maxlength: 220 },
    categoryOrder: { type: Number, required: true, default: 0 },
    iconSlug: { type: String, trim: true, maxlength: 60, default: undefined },
    fallbackIcon: { type: String, enum: SKILL_FALLBACK_ICONS, default: undefined },
    labelNote: { type: String, trim: true, maxlength: 40, default: undefined },
    order: { type: Number, required: true, default: 0 },
    status: {
      type: String,
      enum: PUBLICATION_STATUSES,
      default: "published",
      index: true,
    },
  },
  {
    collection: "skills",
    timestamps: true,
    versionKey: false,
  },
);

skillSchema.index({ status: 1, categoryOrder: 1, order: 1 });

export type SkillDoc = InferSchemaType<typeof skillSchema>;

export const SkillModel =
  (mongoose.models.Skill as mongoose.Model<SkillDoc> | undefined) ??
  mongoose.model<SkillDoc>("Skill", skillSchema);
