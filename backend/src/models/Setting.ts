import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { PUBLICATION_STATUSES, SITE_THEMES } from "./common.js";

const socialLinkSchema = new Schema(
  {
    id: { type: String, required: true, trim: true, maxlength: 40 },
    label: { type: String, required: true, trim: true, maxlength: 60 },
    href: { type: String, required: true, trim: true, maxlength: 300 },
    icon: { type: String, enum: ["github", "linkedin"], required: true },
    handle: { type: String, required: true, trim: true, maxlength: 120 },
    order: { type: Number, required: true, default: 0 },
    status: { type: String, enum: PUBLICATION_STATUSES, default: "published" },
  },
  { _id: false },
);

const settingSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "primary", trim: true },
    siteTitle: { type: String, required: true, trim: true, maxlength: 120 },
    siteDescription: { type: String, required: true, trim: true, maxlength: 300 },
    theme: { type: String, enum: SITE_THEMES, default: "midnight" },
    socialLinks: { type: [socialLinkSchema], default: [] },
    status: {
      type: String,
      enum: PUBLICATION_STATUSES,
      default: "published",
      index: true,
    },
  },
  {
    collection: "settings",
    timestamps: true,
    versionKey: false,
  },
);

export type SettingDoc = InferSchemaType<typeof settingSchema>;

export const SettingModel =
  (mongoose.models.Setting as mongoose.Model<SettingDoc> | undefined) ??
  mongoose.model<SettingDoc>("Setting", settingSchema);
