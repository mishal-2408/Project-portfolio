import mongoose, { Schema, type InferSchemaType } from "mongoose";

// Single-owner admin account schema (populated exclusively via private `npm run admin:setup` in Phase 4).
const adminSchema = new Schema(
  {
    ownerKey: { type: String, required: true, unique: true, default: "owner" },
    username: { type: String, required: true, unique: true, trim: true, lowercase: true },
    passwordHash: { type: String, required: true },
    passwordChangedAt: { type: Date, required: true, default: () => new Date() },
  },
  {
    collection: "admins",
    timestamps: true,
    versionKey: false,
  },
);

export type AdminDoc = InferSchemaType<typeof adminSchema>;

export const AdminModel =
  (mongoose.models.Admin as mongoose.Model<AdminDoc> | undefined) ??
  mongoose.model<AdminDoc>("Admin", adminSchema);
