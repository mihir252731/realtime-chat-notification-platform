import { env } from "../config/env.js";
import { producer, consumer } from "../config/kafka.js";
import { Notification } from "../models/Notification.js";
import { User } from "../models/User.js";
import type {
  DeliveryStatusEvent,
  MessageActivityEvent,
  NotificationEvent
} from "../types/index.js";
import { presenceService } from "./presenceService.js";

let socketEmitter:
  | ((event: string, userId: string, payload: Record<string, unknown>) => void)
  | null = null;

export const kafkaService = {
  registerSocketEmitter(
    emitter: (event: string, userId: string, payload: Record<string, unknown>) => void
  ) {
    socketEmitter = emitter;
  },
  async publishNotification(event: NotificationEvent) {
    await producer.send({
      topic: env.KAFKA_NOTIFICATION_TOPIC,
      messages: [{ value: JSON.stringify(event) }]
    });
  },
  async publishMessageActivity(event: MessageActivityEvent) {
    await producer.send({
      topic: env.KAFKA_ACTIVITY_TOPIC,
      messages: [{ value: JSON.stringify(event) }]
    });
  },
  async publishDeliveryStatus(event: DeliveryStatusEvent) {
    await producer.send({
      topic: env.KAFKA_DELIVERY_TOPIC,
      messages: [{ value: JSON.stringify(event) }]
    });
  },
  async startNotificationConsumer() {
    await consumer.run({
      eachMessage: async ({ message }) => {
        if (!message.value) {
          return;
        }

        const event = JSON.parse(message.value.toString()) as NotificationEvent;
        const actor = await User.findById(event.actorId);

        if (!actor) {
          return;
        }

        const notification = await Notification.create({
          userId: event.recipientId,
          type: "message",
          title: `New message from ${actor.displayName}`,
          body: event.contentPreview,
          conversationId: event.conversationId,
          messageId: event.messageId
        });

        const unreadCount = await presenceService.incrementUnreadCount(
          event.recipientId
        );

        if (socketEmitter) {
          socketEmitter("notification:new", event.recipientId, {
            id: notification.id,
            type: notification.type,
            title: notification.title,
            body: notification.body,
            conversationId: event.conversationId,
            messageId: event.messageId,
            isRead: false,
            unreadCount,
            createdAt: notification.createdAt
          });
        }
      }
    });
  }
};
