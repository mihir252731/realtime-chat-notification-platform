import mongoose, { Schema, Types } from "mongoose";

export interface INotification extends mongoose.Document {
  userId: Types.ObjectId;
  type: "message";
  title: string;
  body: string;
  conversationId: Types.ObjectId;
  messageId: Types.ObjectId;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: ["message"], default: "message" },
    title: { type: String, required: true },
    body: { type: String, required: true },
    conversationId: {
      type: Schema.Types.ObjectId,
      ref: "Conversation",
      required: true
    },
    messageId: { type: Schema.Types.ObjectId, ref: "Message", required: true },
    isRead: { type: Boolean, default: false }
  },
  { timestamps: true }
);

notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });

export const Notification = mongoose.model<INotification>(
  "Notification",
  notificationSchema
);
