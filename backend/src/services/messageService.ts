import mongoose from "mongoose";
import { Conversation } from "../models/Conversation.js";
import { Message } from "../models/Message.js";
import { kafkaService } from "./kafkaService.js";

export const messageService = {
  async listMessages(userId: string, conversationId: string) {
    await ensureUserInConversation(userId, conversationId);

    const messages = await Message.find({
      conversationId: new mongoose.Types.ObjectId(conversationId)
    })
      .sort({ createdAt: 1 })
      .lean();

    return messages.map((message) => ({
      id: message._id,
      conversationId: message.conversationId,
      senderId: message.senderId,
      content: message.content,
      deliveredTo: message.deliveredTo,
      readBy: message.readBy,
      createdAt: message.createdAt,
      clientMessageId: message.clientMessageId
    }));
  },
  async createMessage(
    senderId: string,
    conversationId: string,
    content: string,
    clientMessageId?: string
  ) {
    const conversation = await ensureUserInConversation(senderId, conversationId);

    const message = await Message.create({
      conversationId,
      senderId,
      content,
      readBy: [senderId],
      clientMessageId
    });

    conversation.lastMessageId = message._id as mongoose.Types.ObjectId;
    await conversation.save();

    const recipientIds = conversation.participants
      .map((participantId) => participantId.toString())
      .filter((participantId) => participantId !== senderId);

    await kafkaService.publishMessageActivity({
      type: "message_created",
      conversationId,
      messageId: message.id,
      senderId
    });

    await Promise.all(
      recipientIds.map((recipientId) =>
        kafkaService.publishNotification({
          type: "message_notification",
          recipientId,
          actorId: senderId,
          conversationId,
          messageId: message.id,
          contentPreview: content.slice(0, 120)
        })
      )
    );

    return {
      message,
      recipientIds
    };
  },
  async acknowledgeMessage(recipientId: string, messageId: string) {
    const message = await Message.findById(messageId);
    if (!message) {
      throw new Error("Message not found");
    }

    if (!message.deliveredTo.includes(recipientId)) {
      message.deliveredTo.push(recipientId);
    }

    if (!message.readBy.includes(recipientId)) {
      message.readBy.push(recipientId);
    }

    await message.save();

    await kafkaService.publishDeliveryStatus({
      type: "message_delivered",
      messageId,
      conversationId: message.conversationId.toString(),
      recipientId
    });

    return message;
  }
};

const ensureUserInConversation = async (userId: string, conversationId: string) => {
  const conversation = await Conversation.findOne({
    _id: new mongoose.Types.ObjectId(conversationId),
    participants: new mongoose.Types.ObjectId(userId)
  });

  if (!conversation) {
    throw new Error("Conversation not found");
  }

  return conversation;
};
