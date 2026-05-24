import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { signToken } from "../utils/jwt.js";

export const authService = {
  async register(username: string, password: string, displayName?: string) {
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      throw new Error("Username already exists");
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      username,
      displayName: displayName || username,
      passwordHash,
      avatarColor: randomAvatarColor()
    });

    return {
      token: signToken({
        userId: user.id,
        username: user.username
      }),
      user: sanitizeUser(user)
    };
  },
  async login(username: string, password: string) {
    const user = await User.findOne({ username });
    if (!user) {
      throw new Error("Invalid credentials");
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      throw new Error("Invalid credentials");
    }

    return {
      token: signToken({
        userId: user.id,
        username: user.username
      }),
      user: sanitizeUser(user)
    };
  }
};

export const sanitizeUser = (user: {
  id?: string;
  _id?: { toString(): string };
  username: string;
  displayName: string;
  role: string;
  avatarColor: string;
}) => ({
  id: user.id ?? user._id?.toString() ?? "",
  username: user.username,
  displayName: user.displayName,
  role: user.role,
  avatarColor: user.avatarColor
});

const randomAvatarColor = () => {
  const colors = ["#2563eb", "#db2777", "#16a34a", "#ea580c", "#7c3aed"];
  return colors[Math.floor(Math.random() * colors.length)];
};
