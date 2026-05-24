import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren
} from "react";
import type { AppUser, AuthResponse } from "../types";

interface AuthContextValue {
  token: string | null;
  user: AppUser | null;
  login: (payload: AuthResponse) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const tokenStorageKey = "chat_token";
const userStorageKey = "chat_user";

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AppUser | null>(null);

  useEffect(() => {
    const savedToken = localStorage.getItem(tokenStorageKey);
    const savedUser = localStorage.getItem(userStorageKey);

    if (savedToken) {
      setToken(savedToken);
    }

    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      login: (payload) => {
        setToken(payload.token);
        setUser(payload.user);
        localStorage.setItem(tokenStorageKey, payload.token);
        localStorage.setItem(userStorageKey, JSON.stringify(payload.user));
      },
      logout: () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem(tokenStorageKey);
        localStorage.removeItem(userStorageKey);
      }
    }),
    [token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
