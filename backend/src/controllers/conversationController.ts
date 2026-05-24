import type { Request, Response } from "express";
import { conversationService } from "../services/conversationService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getConversations = asyncHandler(
  async (request: Request, response: Response) => {
    const conversations = await conversationService.listForUser(request.user!.userId);
    response.json(conversations);
  }
);

export const createConversation = asyncHandler(
  async (request: Request, response: Response) => {
    const conversation = await conversationService.createConversation(
      request.user!.userId,
      request.body.participantId
    );

    response.status(201).json({
      id: conversation.id,
      participants: conversation.participants
    });
  }
);
