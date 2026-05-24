import { Router } from "express";
import {
  getNotifications,
  markNotificationsRead
} from "../controllers/notificationController.js";
import { requireAuth } from "../middleware/auth.js";

export const notificationRouter = Router();

notificationRouter.get("/", requireAuth, getNotifications);
notificationRouter.put("/read", requireAuth, markNotificationsRead);
