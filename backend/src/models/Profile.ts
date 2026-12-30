import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { PUBLICATION_STATUSES } from "./common.js";

const profileSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "primary", trim: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    headline: { type: String, required: true, trim: true, maxlength: 160 },
    tagline: { type: String, required: true, trim: true, maxlength: 220 },
    location: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    bio: { type: String, required: true, trim: true, maxlength: 1200 },
    photoMediaId: { type: Schema.Types.ObjectId, ref: "Media", default: null },
    status: {
      type: String,
      enum: PUBLICATION_STATUSES,
      default: "published",
      index: true,
    },
  },
  {
    collection: "profiles",
    timestamps: true,
    versionKey: false,
  },
);

export type ProfileDoc = InferSchemaType<typeof profileSchema>;

export const ProfileModel =
  (mongoose.models.Profile as mongoose.Model<ProfileDoc> | undefined) ??
  mongoose.model<ProfileDoc>("Profile", profileSchema);
