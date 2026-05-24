import http from "http";
import { Server } from "socket.io";
import { createApp } from "./app.js";
import { connectDatabase } from "./config/db.js";
import { env } from "./config/env.js";
import { connectKafka } from "./config/kafka.js";
import { kafkaService } from "./services/kafkaService.js";
import { seedDemoData } from "./seed/demoSeed.js";
import { registerSocketHandlers } from "./socket/index.js";

const bootstrap = async () => {
  await connectDatabase();
  if (env.SEED_ON_START) {
    await seedDemoData();
  }

  await connectKafka();

  const app = createApp();
  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: env.CLIENT_URL,
      credentials: true
    }
  });

  const socketApi = registerSocketHandlers(io);
  kafkaService.registerSocketEmitter(socketApi.emitToUser);
  await kafkaService.startNotificationConsumer();

  server.listen(env.PORT, () => {
    console.log(`Backend listening on port ${env.PORT}`);
  });
};

bootstrap().catch((error) => {
  console.error("Failed to start backend", error);
  process.exit(1);
});
