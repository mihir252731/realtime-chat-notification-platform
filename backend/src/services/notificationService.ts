import mongoose from "mongoose";
import { Notification } from "../models/Notification.js";
import { presenceService } from "./presenceService.js";

export const notificationService = {
  async listForUser(userId: string) {
    const notifications = await Notification.find({
      userId: new mongoose.Types.ObjectId(userId)
    })
      .sort({ createdAt: -1 })
      .lean();

    const unreadCount = notifications.filter((item) => !item.isRead).length;
    await presenceService.setUnreadCount(userId, unreadCount);

    return {
      unreadCount,
      notifications: notifications.map((notification) => ({
        id: notification._id,
        type: notification.type,
        title: notification.title,
        body: notification.body,
        conversationId: notification.conversationId,
        messageId: notification.messageId,
        isRead: notification.isRead,
        createdAt: notification.createdAt
      }))
    };
  },
  async markAllRead(userId: string) {
    const result = await Notification.updateMany(
      {
        userId: new mongoose.Types.ObjectId(userId),
        isRead: false
      },
      {
        $set: { isRead: true }
      }
    );

    await presenceService.setUnreadCount(userId, 0);
    return result.modifiedCount;
  }
};
