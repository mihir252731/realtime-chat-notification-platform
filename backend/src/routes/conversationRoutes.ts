import { Router } from "express";
import {
  createConversation,
  getConversations
} from "../controllers/conversationController.js";
import { requireAuth } from "../middleware/auth.js";

export const conversationRouter = Router();

conversationRouter.get("/", requireAuth, getConversations);
conversationRouter.post("/", requireAuth, createConversation);
