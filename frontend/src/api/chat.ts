import { api } from "./client";
import type { Conversation, Message, NotificationItem, AppUser } from "../types";

export const chatApi = {
  getUsers: async () => {
    const { data } = await api.get<AppUser[]>("/users");
    return data;
  },
  getConversations: async () => {
    const { data } = await api.get<Conversation[]>("/conversations");
    return data;
  },
  createConversation: async (participantId: string) => {
    const { data } = await api.post<{ id: string }>("/conversations", { participantId });
    return data;
  },
  getMessages: async (conversationId: string) => {
    const { data } = await api.get<Message[]>(`/messages/${conversationId}`);
    return data;
  },
  postMessage: async (conversationId: string, content: string, clientMessageId: string) => {
    const { data } = await api.post<Message>("/messages", {
      conversationId,
      content,
      clientMessageId
    });
    return data;
  },
  getNotifications: async () => {
    const { data } = await api.get<{
      unreadCount: number;
      notifications: NotificationItem[];
    }>("/notifications");
    return data;
  },
  markNotificationsRead: async () => {
    const { data } = await api.put("/notifications/read");
    return data;
  }
};
