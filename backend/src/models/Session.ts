import mongoose, { Schema, type InferSchemaType } from "mongoose";

const sessionSchema = new Schema(
  {
    tokenHash: { type: String, required: true, unique: true },
    adminId: { type: Schema.Types.ObjectId, ref: "Admin", required: true, index: true },
    csrfTokenHash: { type: String, required: true },
    lastSeenAt: { type: Date, required: true, default: () => new Date() },
    absoluteExpiresAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true },
  },
  {
    collection: "sessions",
    timestamps: true,
    versionKey: false,
  },
);

// TTL cleanup for expired server-side sessions.
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type SessionDoc = InferSchemaType<typeof sessionSchema>;

export const SessionModel =
  (mongoose.models.Session as mongoose.Model<SessionDoc> | undefined) ??
  mongoose.model<SessionDoc>("Session", sessionSchema);
