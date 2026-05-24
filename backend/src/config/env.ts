import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  MONGODB_URI: z.string().min(1),
  JWT_SECRET: z.string().min(8),
  REDIS_URL: z.string().min(1),
  KAFKA_BROKERS: z.string().min(1),
  KAFKA_CLIENT_ID: z.string().min(1).default("realtime-chat-backend"),
  KAFKA_GROUP_ID: z.string().min(1).default("realtime-chat-notifications"),
  KAFKA_NOTIFICATION_TOPIC: z.string().min(1).default("notification-events"),
  KAFKA_ACTIVITY_TOPIC: z.string().min(1).default("message-activity-events"),
  KAFKA_DELIVERY_TOPIC: z.string().min(1).default("delivery-status-events"),
  CLIENT_URL: z.string().min(1).default("http://localhost:3000"),
  SEED_ON_START: z
    .string()
    .optional()
    .transform((value) => value === "true")
});

export const env = envSchema.parse(process.env);
export const kafkaBrokers = env.KAFKA_BROKERS.split(",").map((broker) =>
  broker.trim()
);
