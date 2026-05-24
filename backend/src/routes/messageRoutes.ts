import { Router } from "express";
import { getMessages, postMessage } from "../controllers/messageController.js";
import { requireAuth } from "../middleware/auth.js";

export const messageRouter = Router();

messageRouter.get("/:conversationId", requireAuth, getMessages);
messageRouter.post("/", requireAuth, postMessage);
