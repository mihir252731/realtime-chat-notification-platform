import type { Request, Response } from "express";
import { authService } from "../services/authService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const register = asyncHandler(async (request: Request, response: Response) => {
  const { username, password, displayName } = request.body;
  const result = await authService.register(username, password, displayName);
  response.status(201).json(result);
});

export const login = asyncHandler(async (request: Request, response: Response) => {
  const { username, password } = request.body;
  const result = await authService.login(username, password);
  response.json(result);
});
