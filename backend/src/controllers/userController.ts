import type { Request, Response } from "express";
import { User } from "../models/User.js";
import { presenceService } from "../services/presenceService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getUsers = asyncHandler(async (request: Request, response: Response) => {
  const currentUserId = request.user!.userId;
  const users = await User.find({ _id: { $ne: currentUserId } })
    .sort({ username: 1 })
    .lean();
  const onlineUsers = await presenceService.getOnlineUserIds();

  response.json(
    users.map((user) => ({
      id: user._id,
      username: user.username,
      displayName: user.displayName,
      role: user.role,
      avatarColor: user.avatarColor,
      online: onlineUsers.includes(user._id.toString())
    }))
  );
});
