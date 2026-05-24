import { Router } from "express";
import { getUsers } from "../controllers/userController.js";
import { requireAuth } from "../middleware/auth.js";

export const userRouter = Router();

userRouter.get("/", requireAuth, getUsers);
