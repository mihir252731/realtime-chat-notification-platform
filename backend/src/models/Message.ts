import mongoose, { Schema, Types } from "mongoose";

export interface IMessage extends mongoose.Document {
  conversationId: Types.ObjectId;
  senderId: Types.ObjectId;
  content: string;
  deliveredTo: string[];
  readBy: string[];
  clientMessageId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const messageSchema = new Schema<IMessage>(
  {
    conversationId: {
      type: Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
      index: true
    },
    senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true, trim: true },
    deliveredTo: { type: [String], default: [] },
    readBy: { type: [String], default: [] },
    clientMessageId: { type: String }
  },
  { timestamps: true }
);

messageSchema.index({ conversationId: 1, createdAt: -1 });

export const Message = mongoose.model<IMessage>("Message", messageSchema);
