import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { PUBLICATION_STATUSES } from "./common.js";

const certificationSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    issuer: { type: String, required: true, trim: true, maxlength: 120 },
    date: { type: String, required: true, trim: true, maxlength: 60 },
    credentialId: { type: String, trim: true, maxlength: 120, default: undefined },
    verificationUrl: { type: String, trim: true, maxlength: 300, default: undefined },
    issuerLogoSlug: { type: String, trim: true, maxlength: 60, default: undefined },
    mediaId: { type: Schema.Types.ObjectId, ref: "Media", default: null },
    order: { type: Number, required: true, default: 0 },
    status: {
      type: String,
      enum: PUBLICATION_STATUSES,
      default: "published",
      index: true,
    },
  },
  {
    collection: "certifications",
    timestamps: true,
    versionKey: false,
  },
);

certificationSchema.index({ status: 1, order: 1 });

export type CertificationDoc = InferSchemaType<typeof certificationSchema>;

export const CertificationModel =
  (mongoose.models.Certification as mongoose.Model<CertificationDoc> | undefined) ??
  mongoose.model<CertificationDoc>("Certification", certificationSchema);
