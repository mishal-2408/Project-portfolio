import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { PUBLICATION_STATUSES } from "./common.js";

const hackathonSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    event: { type: String, required: true, trim: true, maxlength: 140 },
    date: { type: String, required: true, trim: true, maxlength: 60 },
    organizer: { type: String, required: true, trim: true, maxlength: 140 },
    result: { type: String, required: true, trim: true, maxlength: 80 },
    scaleNote: { type: String, required: true, trim: true, maxlength: 120 },
    relatedProjectSlug: { type: String, trim: true, lowercase: true, default: undefined },
    relatedProjectTitle: { type: String, trim: true, maxlength: 100, default: undefined },
    description: { type: String, required: true, trim: true, maxlength: 600 },
    galleryMediaIds: {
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
    collection: "hackathons",
    timestamps: true,
    versionKey: false,
  },
);

hackathonSchema.index({ status: 1, order: 1 });

export type HackathonDoc = InferSchemaType<typeof hackathonSchema>;

export const HackathonModel =
  (mongoose.models.Hackathon as mongoose.Model<HackathonDoc> | undefined) ??
  mongoose.model<HackathonDoc>("Hackathon", hackathonSchema);
