import mongoose, { Schema, type InferSchemaType } from "mongoose";

const messageSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    subject: { type: String, required: true, trim: true, maxlength: 160 },
    message: { type: String, required: true, trim: true, maxlength: 4000 },
    isRead: { type: Boolean, default: false, index: true },
    ipHash: { type: String, trim: true, maxlength: 128, default: undefined },
  },
  {
    collection: "messages",
    timestamps: true,
    versionKey: false,
  },
);

messageSchema.index({ createdAt: -1 });

export type MessageDoc = InferSchemaType<typeof messageSchema>;

export const MessageModel =
  (mongoose.models.Message as mongoose.Model<MessageDoc> | undefined) ??
  mongoose.model<MessageDoc>("Message", messageSchema);
