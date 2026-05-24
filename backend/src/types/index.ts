export interface JwtPayload {
  userId: string;
  username: string;
}

export interface AuthBody {
  username: string;
  password: string;
  displayName?: string;
}

export interface SendMessagePayload {
  conversationId: string;
  content: string;
  clientMessageId?: string;
}

export interface TypingPayload {
  conversationId: string;
}

export interface NotificationEvent {
  type: "message_notification";
  recipientId: string;
  actorId: string;
  conversationId: string;
  messageId: string;
  contentPreview: string;
}

export interface MessageActivityEvent {
  type: "message_created";
  conversationId: string;
  messageId: string;
  senderId: string;
}

export interface DeliveryStatusEvent {
  type: "message_delivered";
  messageId: string;
  conversationId: string;
  recipientId: string;
}
