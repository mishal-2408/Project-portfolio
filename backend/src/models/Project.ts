import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { PUBLICATION_STATUSES, SKILL_FALLBACK_ICONS } from "./common.js";

const projectTechSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    iconSlug: { type: String, trim: true, maxlength: 60, default: undefined },
    fallbackIcon: { type: String, enum: SKILL_FALLBACK_ICONS, default: undefined },
    labelNote: { type: String, trim: true, maxlength: 40, default: undefined },
  },
  { _id: false },
);

const architectureNodeSchema = new Schema(
  {
    layer: { type: String, required: true, trim: true, maxlength: 40 },
    label: { type: String, required: true, trim: true, maxlength: 120 },
    detail: { type: String, required: true, trim: true, maxlength: 260 },
  },
  { _id: false },
);

const projectSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    subtitle: { type: String, required: true, trim: true, maxlength: 180 },
    eventContext: { type: String, trim: true, maxlength: 160, default: undefined },
    summary: { type: String, required: true, trim: true, maxlength: 500 },
    problem: { type: String, required: true, trim: true, maxlength: 1000 },
    solution: { type: String, required: true, trim: true, maxlength: 1000 },
    features: { type: [String], default: [] },
    contribution: { type: String, required: true, trim: true, maxlength: 400 },
    projectStatus: { type: String, required: true, trim: true, maxlength: 100 },
    statusTone: { type: String, enum: ["sky", "amber", "muted"], default: "amber" },
    disclaimer: { type: String, trim: true, maxlength: 300, default: undefined },
    liveUrl: { type: String, trim: true, maxlength: 300, default: undefined },
    repoUrl: { type: String, trim: true, maxlength: 300, default: undefined },
    techStack: { type: [projectTechSchema], default: [] },
    architecture: { type: [architectureNodeSchema], default: [] },
    thumbnailMediaId: { type: Schema.Types.ObjectId, ref: "Media", default: null },
    screenshotMediaIds: {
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
    collection: "projects",
    timestamps: true,
    versionKey: false,
  },
);

projectSchema.index({ status: 1, order: 1 });

export type ProjectDoc = InferSchemaType<typeof projectSchema>;

export const ProjectModel =
  (mongoose.models.Project as mongoose.Model<ProjectDoc> | undefined) ??
  mongoose.model<ProjectDoc>("Project", projectSchema);
