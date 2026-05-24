import bcrypt from "bcryptjs";
import { Conversation } from "../models/Conversation.js";
import { Message } from "../models/Message.js";
import { Notification } from "../models/Notification.js";
import { User } from "../models/User.js";

export const seedDemoData = async () => {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    return;
  }

  const passwordHash = await bcrypt.hash("password123", 10);

  const [demo1, demo2, admin] = await User.create([
    {
      username: "demo1",
      displayName: "Demo One",
      passwordHash,
      role: "user",
      avatarColor: "#2563eb"
    },
    {
      username: "demo2",
      displayName: "Demo Two",
      passwordHash,
      role: "user",
      avatarColor: "#db2777"
    },
    {
      username: "admin",
      displayName: "Support Admin",
      passwordHash,
      role: "admin",
      avatarColor: "#16a34a"
    }
  ]);

  const [conversationA, conversationB] = await Conversation.create([
    { participants: [demo1._id, demo2._id] },
    { participants: [demo1._id, admin._id] }
  ]);

  const messages = await Message.create([
    {
      conversationId: conversationA._id,
      senderId: demo1._id,
      content: "Hey demo2, testing the real-time chat feed.",
      deliveredTo: [demo2.id],
      readBy: [demo1.id, demo2.id]
    },
    {
      conversationId: conversationA._id,
      senderId: demo2._id,
      content: "Looks good. I can see typing and delivery status working.",
      deliveredTo: [demo1.id],
      readBy: [demo2.id]
    },
    {
      conversationId: conversationB._id,
      senderId: admin._id,
      content: "Support admin here. Let me know if you want to test alerts.",
      deliveredTo: [demo1.id],
      readBy: [admin.id]
    }
  ]);

  conversationA.lastMessageId = messages[1]._id as any;
  conversationB.lastMessageId = messages[2]._id as any;
  await Promise.all([conversationA.save(), conversationB.save()]);

  await Notification.create([
    {
      userId: demo1._id,
      type: "message",
      title: "New message from Demo Two",
      body: "Looks good. I can see typing and delivery status working.",
      conversationId: conversationA._id,
      messageId: messages[1]._id,
      isRead: false
    },
    {
      userId: demo1._id,
      type: "message",
      title: "New message from Support Admin",
      body: "Support admin here. Let me know if you want to test alerts.",
      conversationId: conversationB._id,
      messageId: messages[2]._id,
      isRead: false
    }
  ]);
};
