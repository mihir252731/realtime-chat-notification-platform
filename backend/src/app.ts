import cors from "cors";
import express from "express";
import { authRouter } from "./routes/authRoutes.js";
import { conversationRouter } from "./routes/conversationRoutes.js";
import { messageRouter } from "./routes/messageRoutes.js";
import { notificationRouter } from "./routes/notificationRoutes.js";
import { userRouter } from "./routes/userRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { env } from "./config/env.js";

export const createApp = () => {
  const app = express();

  app.use(
    cors({
      origin: env.CLIENT_URL,
      credentials: true
    })
  );
  app.use(express.json());

  app.get("/api/health", (_request, response) => {
    response.json({ status: "ok" });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/users", userRouter);
  app.use("/api/conversations", conversationRouter);
  app.use("/api/messages", messageRouter);
  app.use("/api/notifications", notificationRouter);

  app.use(errorHandler);

  return app;
};
