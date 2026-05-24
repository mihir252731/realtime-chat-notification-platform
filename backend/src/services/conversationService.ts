import mongoose from "mongoose";
import { Conversation } from "../models/Conversation.js";
import { Message } from "../models/Message.js";
import { User } from "../models/User.js";
import { presenceService } from "./presenceService.js";

export const conversationService = {
  async listForUser(userId: string) {
    const conversations = await Conversation.find({
      participants: new mongoose.Types.ObjectId(userId)
    })
      .populate("participants", "username displayName avatarColor role")
      .populate("lastMessageId")
      .sort({ updatedAt: -1 })
      .lean();

    const unreadCounts = await Promise.all(
      conversations.map((conversation) =>
        Message.countDocuments({
          conversationId: conversation._id,
          senderId: { $ne: new mongoose.Types.ObjectId(userId) },
          readBy: { $ne: userId }
        })
      )
    );

    return Promise.all(
      conversations.map(async (conversation, index) => {
        const participantIds = conversation.participants.map((participant: any) =>
          participant._id.toString()
        );
        const onlineParticipantIds = await Promise.all(
          participantIds.map(async (participantId) => ({
            participantId,
            online:
              participantId === userId
                ? true
                : await presenceService.isOnline(participantId)
          }))
        );

        return {
          id: conversation._id,
          participants: conversation.participants.map((participant: any) => ({
            id: participant._id,
            username: participant.username,
            displayName: participant.displayName,
            avatarColor: participant.avatarColor,
            role: participant.role,
            online:
              onlineParticipantIds.find(
                (item) => item.participantId === participant._id.toString()
              )?.online ?? false
          })),
          lastMessage: conversation.lastMessageId,
          unreadCount: unreadCounts[index],
          updatedAt: conversation.updatedAt
        };
      })
    );
  },
  async createConversation(initiatorId: string, participantId: string) {
    if (initiatorId === participantId) {
      throw new Error("Cannot create a conversation with yourself");
    }

    const participants = [initiatorId, participantId].sort();
    const existingConversation = await Conversation.findOne({
      participants: {
        $all: participants.map((id) => new mongoose.Types.ObjectId(id))
      },
      $expr: { $eq: [{ $size: "$participants" }, 2] }
    });

    if (existingConversation) {
      return existingConversation;
    }

    const user = await User.findById(participantId);
    if (!user) {
      throw new Error("Participant not found");
    }

    return Conversation.create({
      participants: participants.map((id) => new mongoose.Types.ObjectId(id))
    });
  }
};
