import { api } from "./client";
import type { AuthResponse } from "../types";

export const authApi = {
  login: async (username: string, password: string) => {
    const { data } = await api.post<AuthResponse>("/auth/login", { username, password });
    return data;
  },
  register: async (username: string, password: string, displayName: string) => {
    const { data } = await api.post<AuthResponse>("/auth/register", {
      username,
      password,
      displayName
    });
    return data;
  }
};
