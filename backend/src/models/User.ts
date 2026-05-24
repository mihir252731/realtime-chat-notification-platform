import mongoose, { Schema } from "mongoose";

export interface IUser extends mongoose.Document {
  username: string;
  displayName: string;
  passwordHash: string;
  role: "user" | "admin";
  avatarColor: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    username: { type: String, required: true, unique: true, index: true },
    displayName: { type: String, required: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    avatarColor: { type: String, required: true, default: "#2563eb" }
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>("User", userSchema);
