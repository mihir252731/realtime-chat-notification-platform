import mongoose, { Schema, Types } from "mongoose";

export interface IConversation extends mongoose.Document {
  participants: Types.ObjectId[];
  lastMessageId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const conversationSchema = new Schema<IConversation>(
  {
    participants: [{ type: Schema.Types.ObjectId, ref: "User", required: true }],
    lastMessageId: { type: Schema.Types.ObjectId, ref: "Message" }
  },
  { timestamps: true }
);

conversationSchema.index({ participants: 1 });

export const Conversation = mongoose.model<IConversation>(
  "Conversation",
  conversationSchema
);
