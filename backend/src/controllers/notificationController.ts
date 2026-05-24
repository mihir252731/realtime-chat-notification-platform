import type { Request, Response } from "express";
import { notificationService } from "../services/notificationService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getNotifications = asyncHandler(
  async (request: Request, response: Response) => {
    const result = await notificationService.listForUser(request.user!.userId);
    response.json(result);
  }
);

export const markNotificationsRead = asyncHandler(
  async (request: Request, response: Response) => {
    const updated = await notificationService.markAllRead(request.user!.userId);
    response.json({ updated });
  }
);
