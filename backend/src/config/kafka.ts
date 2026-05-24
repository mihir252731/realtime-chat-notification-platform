import { Kafka, logLevel } from "kafkajs";
import { env, kafkaBrokers } from "./env.js";

const kafka = new Kafka({
  clientId: env.KAFKA_CLIENT_ID,
  brokers: kafkaBrokers,
  logLevel: logLevel.NOTHING
});

export const producer = kafka.producer();
export const consumer = kafka.consumer({ groupId: env.KAFKA_GROUP_ID });

export const connectKafka = async () => {
  await retryAsync(async () => {
    await producer.connect();
    await consumer.connect();
    await consumer.subscribe({
      topic: env.KAFKA_NOTIFICATION_TOPIC,
      fromBeginning: false
    });
  }, 10, 3000);
};

const retryAsync = async (
  operation: () => Promise<void>,
  maxAttempts: number,
  delayMs: number
) => {
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      await operation();
      return;
    } catch (error) {
      lastError = error;
      console.warn(`Kafka connection attempt ${attempt} failed.`);
      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }

  throw lastError;
};
