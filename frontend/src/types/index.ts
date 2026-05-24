export interface AppUser {
  id: string;
  username: string;
  displayName: string;
  role: string;
  avatarColor: string;
  online?: boolean;
}

export interface AuthResponse {
  token: string;
  user: AppUser;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  deliveredTo: string[];
  readBy: string[];
  createdAt: string;
  clientMessageId?: string;
}

export interface Conversation {
  id: string;
  participants: AppUser[];
  unreadCount: number;
  updatedAt: string;
  lastMessage?: Message;
}

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body: string;
  conversationId: string;
  messageId: string;
  isRead: boolean;
  unreadCount?: number;
  createdAt: string;
}
