import type { Request, Response } from "express";
import { messageService } from "../services/messageService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getMessages = asyncHandler(async (request: Request, response: Response) => {
  const conversationId = Array.isArray(request.params.conversationId)
    ? request.params.conversationId[0]
    : request.params.conversationId;
  const messages = await messageService.listMessages(
    request.user!.userId,
    conversationId
  );
  response.json(messages);
});

export const postMessage = asyncHandler(async (request: Request, response: Response) => {
  const { conversationId, content, clientMessageId } = request.body;
  const result = await messageService.createMessage(
    request.user!.userId,
    conversationId,
    content,
    clientMessageId
  );

  response.status(201).json({
    id: result.message.id,
    conversationId: result.message.conversationId,
    senderId: result.message.senderId,
    content: result.message.content,
    deliveredTo: result.message.deliveredTo,
    readBy: result.message.readBy,
    createdAt: result.message.createdAt,
    clientMessageId: result.message.clientMessageId
  });
});
